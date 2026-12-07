"""
Upload local project code to the VPS and restart drawing-board.

Used by update-from-github.bat after `git pull` (works with private GitHub repos
because auth stays on your PC).

Requires: pip install paramiko
Secrets: deploy/secrets.env
"""
from __future__ import annotations

import os
import tarfile
import tempfile
from pathlib import Path

import paramiko

ROOT = Path(__file__).resolve().parents[1]
SECRETS = Path(__file__).resolve().parent / "secrets.env"

UPLOAD_PATHS = [
    "package.json",
    "package-lock.json",
    "server",
    "public",
]


def load_secrets() -> dict[str, str]:
    vals = {
        "DE_HOST": os.environ.get("DE_HOST", "217.114.43.234"),
        "DE_USER": os.environ.get("DE_USER", "root"),
        "DE_PASS": os.environ.get("DE_PASS", ""),
        "REMOTE_DIR": os.environ.get("REMOTE_DIR", "/opt/drawing_board"),
        "SERVICE_NAME": os.environ.get("SERVICE_NAME", "drawing-board"),
        "PORT": os.environ.get("PORT", "8788"),
    }
    if SECRETS.exists():
        for line in SECRETS.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            vals[key.strip()] = value.strip()
    # aliases
    if os.environ.get("HOST"):
        vals["DE_HOST"] = os.environ["HOST"]
    if os.environ.get("PASS"):
        vals["DE_PASS"] = os.environ["PASS"]
    if not vals["DE_PASS"]:
        raise SystemExit(
            "Missing DE_PASS in deploy/secrets.env (or PASS env var)."
        )
    return vals


def prepare_dist() -> None:
    public = ROOT / "public"
    dist = ROOT / "dist"
    dist.mkdir(parents=True, exist_ok=True)
    if not public.exists():
        return
    for src in public.rglob("*"):
        if src.is_file():
            dest = dist / src.relative_to(public)
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(src.read_bytes())
    print("synced public/ -> dist/")


def make_archive(*, include_assets: bool) -> Path:
    tmp = Path(tempfile.mkdtemp()) / "drawing_board_code.tar.gz"
    with tarfile.open(tmp, "w:gz") as tar:
        for name in UPLOAD_PATHS:
            path = ROOT / name
            if path.exists():
                tar.add(path, arcname=name)
                print("pack", name)
        dist = ROOT / "dist"
        if dist.exists():
            for child in dist.iterdir():
                if child.name == "assets":
                    drawing = child / "drawing"
                    if not drawing.exists():
                        continue
                    if include_assets:
                        tar.add(drawing, arcname="dist/assets/drawing")
                        print("pack dist/assets/drawing (full)")
                    else:
                        catalog = drawing / "catalog.json"
                        if catalog.exists():
                            tar.add(catalog, arcname="dist/assets/drawing/catalog.json")
                            print("pack catalog.json")
                        vendor = drawing / "vendor"
                        if vendor.exists():
                            tar.add(vendor, arcname="dist/assets/drawing/vendor")
                            print("pack vendor")
                    continue
                tar.add(child, arcname=f"dist/{child.name}")
                print("pack", f"dist/{child.name}")
        # systemd unit helper
        unit = ROOT / "deploy" / "drawing-board.service"
        if unit.exists():
            tar.add(unit, arcname="deploy/drawing-board.service")
    print(f"archive {tmp.stat().st_size / 1e6:.2f} MB")
    return tmp


def run(client: paramiko.SSHClient, cmd: str, timeout: int = 600) -> str:
    print(">>", cmd.strip().splitlines()[0][:120])
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode(errors="replace")
    err = stderr.read().decode(errors="replace")
    code = stdout.channel.recv_exit_status()
    if out.strip():
        print(out[-4000:])
    if err.strip():
        print("ERR:", err[-1500:])
    if code != 0:
        raise RuntimeError(f"remote command failed ({code})")
    return out


def main() -> None:
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--with-assets",
        action="store_true",
        help="Also upload sticker thumbs/items (large).",
    )
    args = parser.parse_args()

    secrets = load_secrets()
    prepare_dist()
    archive = make_archive(include_assets=args.with_assets)

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    host = secrets["DE_HOST"]
    print(f"Connecting to {secrets['DE_USER']}@{host} ...")
    client.connect(
        host,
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
        port = secrets["PORT"]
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
PORT="{port}"
SERVICE="{service}"
mkdir -p "$APP" "$APP/data/rooms" "$APP/dist/assets/drawing"
tar -xzf {remote_tar} -C "$APP"
rm -f {remote_tar}
cd "$APP"
if [ -d public ]; then cp -a public/. dist/; fi
command -v node >/dev/null || {{
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -qq nodejs
}}
npm install --omit=dev --no-fund --no-audit --legacy-peer-deps
cat > /etc/systemd/system/${{SERVICE}}.service << EOF
[Unit]
Description=Draw & Learn collaborative board (port ${{PORT}})
After=network.target

[Service]
Type=simple
WorkingDirectory=$APP
Environment=PORT=$PORT
Environment=HOST=0.0.0.0
Environment=NODE_ENV=production
ExecStart=/usr/bin/node $APP/server/host.mjs
Restart=on-failure
RestartSec=3
User=root

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable "$SERVICE"
systemctl restart "$SERVICE"
if command -v ufw >/dev/null; then
  ufw allow ${{PORT}}/tcp comment 'drawing-board' || true
fi
sleep 1
systemctl --no-pager --full status "$SERVICE" | head -20
curl -s -o /dev/null -w "HTTP %{{http_code}}\\n" http://127.0.0.1:${{PORT}}/draw.html || true
echo READY
""",
            timeout=600,
        )
    finally:
        client.close()
        archive.unlink(missing_ok=True)

    print()
    print("Live:")
    print(f"  http://{host}:{secrets['PORT']}/draw.html?st=maya&role=admin")
    print(f"  http://{host}:{secrets['PORT']}/draw.html?st=maya&role=student")


if __name__ == "__main__":
    main()
