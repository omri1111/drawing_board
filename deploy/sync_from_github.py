"""
Pull is done by update-from-github.bat. This script uploads the local tree
to the VPS and restarts the drawing-board service.

Requires: pip install paramiko
Secrets: deploy/secrets.env  (see secrets.env.example)
"""
from __future__ import annotations

import os
import tarfile
import tempfile
from pathlib import Path

import paramiko

ROOT = Path(__file__).resolve().parents[1]
SECRETS = Path(__file__).resolve().parent / "secrets.env"

# Code/config to ship (assets under dist/assets/drawing stay on server unless missing)
UPLOAD_PATHS = [
    "package.json",
    "package-lock.json",
    "server",
    "public",
]


def load_secrets() -> dict[str, str]:
    vals = {
        "DE_HOST": os.environ.get("DE_HOST", "179.253.68.154"),
        "DE_USER": os.environ.get("DE_USER", "root"),
        "DE_PASS": os.environ.get("DE_PASS", ""),
        "REMOTE_DIR": os.environ.get("REMOTE_DIR", "/opt/drawing_board"),
        "SERVICE_NAME": os.environ.get("SERVICE_NAME", "drawing-board"),
    }
    if SECRETS.exists():
        for line in SECRETS.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            vals[key.strip()] = value.strip()
    if not vals["DE_PASS"]:
        raise SystemExit(
            "Missing DE_PASS. Copy deploy/secrets.env.example to deploy/secrets.env "
            "and set your server password (or set DE_PASS env var)."
        )
    return vals


def prepare_dist() -> None:
    """Mirror public/ into dist/ so the Node host serves the latest UI."""
    public = ROOT / "public"
    dist = ROOT / "dist"
    dist.mkdir(parents=True, exist_ok=True)
    if not public.exists():
        return
    for src in public.rglob("*"):
        if src.is_file():
            rel = src.relative_to(public)
            dest = dist / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(src.read_bytes())
    print("synced public/ -> dist/")


def make_archive() -> Path:
    tmp = Path(tempfile.mkdtemp()) / "drawing_board_code.tar.gz"
    with tarfile.open(tmp, "w:gz") as tar:
        for name in UPLOAD_PATHS:
            path = ROOT / name
            if path.exists():
                tar.add(path, arcname=name)
                print("pack", name)
        # Always ship a fresh dist UI snapshot (without re-uploading huge PNG assets)
        dist = ROOT / "dist"
        if dist.exists():
            for child in dist.iterdir():
                if child.name == "assets":
                    # ship catalog.json only if present; keep server thumbs/items
                    catalog = child / "drawing" / "catalog.json"
                    if catalog.exists():
                        tar.add(catalog, arcname="dist/assets/drawing/catalog.json")
                        print("pack dist/assets/drawing/catalog.json")
                    continue
                tar.add(child, arcname=f"dist/{child.name}")
                print("pack", f"dist/{child.name}")
    print(f"archive {tmp.stat().st_size / 1e6:.2f} MB")
    return tmp


def run(client: paramiko.SSHClient, cmd: str, timeout: int = 600) -> str:
    print(">>", cmd.strip().splitlines()[0][:100])
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode(errors="replace")
    err = stderr.read().decode(errors="replace")
    code = stdout.channel.recv_exit_status()
    if out.strip():
        print(out[-3000:])
    if err.strip():
        print("ERR:", err[-1500:])
    if code != 0:
        raise RuntimeError(f"remote command failed ({code})")
    return out


def main() -> None:
    secrets = load_secrets()
    prepare_dist()
    archive = make_archive()

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(
        secrets["DE_HOST"],
        username=secrets["DE_USER"],
        password=secrets["DE_PASS"],
        timeout=30,
        allow_agent=False,
        look_for_keys=False,
        banner_timeout=30,
        auth_timeout=30,
    )
    try:
        remote_dir = secrets["REMOTE_DIR"]
        service = secrets["SERVICE_NAME"]
        remote_tar = "/tmp/drawing_board_code.tar.gz"

        sftp = client.open_sftp()
        print("uploading", archive)
        sftp.put(str(archive), remote_tar)
        sftp.close()

        run(
            client,
            f"""
set -e
APP="{remote_dir}"
test -d "$APP" || {{ echo "Missing $APP — run initial install first"; exit 1; }}
# Extract over existing install; preserve data/ and drawing assets
tar -xzf {remote_tar} -C "$APP"
rm -f {remote_tar}
mkdir -p "$APP/data/rooms" "$APP/dist/assets/drawing"
cd "$APP"
# Refresh UI from public if dist copy is incomplete
if [ -d public ]; then
  cp -a public/. dist/
fi
npm install --omit=dev --no-fund --no-audit --legacy-peer-deps
systemctl restart {service}
sleep 1
systemctl --no-pager --full status {service} | head -20
curl -s -o /dev/null -w "HTTP %{{http_code}}\\n" http://127.0.0.1:8788/draw.html
echo READY
""",
            timeout=600,
        )
    finally:
        client.close()
        archive.unlink(missing_ok=True)

    host = secrets["DE_HOST"]
    print()
    print("Live:")
    print(f"  http://{host}:8788/draw.html?st=maya&role=admin")


if __name__ == "__main__":
    main()
