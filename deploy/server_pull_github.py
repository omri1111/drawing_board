"""
SSH to the VPS and update /opt/drawing_board from GitHub, then restart the service.

Used by update-from-github.bat — the PC does not upload app files; the server pulls.

Requires: pip install paramiko
Secrets: deploy/secrets.env (see secrets.env.example)
"""
from __future__ import annotations

import os
import shlex
from pathlib import Path

import paramiko

SECRETS = Path(__file__).resolve().parent / "secrets.env"
DEFAULT_REPO = "https://github.com/omri1111/drawing_board.git"


def load_secrets() -> dict[str, str]:
    vals = {
        "DE_HOST": os.environ.get("DE_HOST", "179.253.68.154"),
        "DE_USER": os.environ.get("DE_USER", "root"),
        "DE_PASS": os.environ.get("DE_PASS", ""),
        "REMOTE_DIR": os.environ.get("REMOTE_DIR", "/opt/drawing_board"),
        "SERVICE_NAME": os.environ.get("SERVICE_NAME", "drawing-board"),
        "GIT_REPO": os.environ.get("GIT_REPO", DEFAULT_REPO),
        "GIT_BRANCH": os.environ.get("GIT_BRANCH", "main"),
        "GITHUB_TOKEN": os.environ.get("GITHUB_TOKEN", ""),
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
            "and set your server password."
        )
    return vals


def clone_url(secrets: dict[str, str]) -> str:
    """Build clone URL; inject token for private GitHub repos if provided."""
    url = secrets["GIT_REPO"]
    token = secrets.get("GITHUB_TOKEN") or ""
    if token and "github.com" in url and "@" not in url:
        # https://github.com/org/repo.git -> https://TOKEN@github.com/org/repo.git
        url = url.replace("https://", f"https://{token}@")
    return url


def run(client: paramiko.SSHClient, cmd: str, timeout: int = 600) -> str:
    print(">>", cmd.strip().splitlines()[0][:120])
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode(errors="replace")
    err = stderr.read().decode(errors="replace")
    code = stdout.channel.recv_exit_status()
    if out.strip():
        print(out[-4000:])
    if err.strip():
        # git writes progress to stderr — show it, fail only on nonzero exit
        print(err[-2000:])
    if code != 0:
        raise RuntimeError(f"remote command failed ({code})")
    return out


def main() -> None:
    secrets = load_secrets()
    app = secrets["REMOTE_DIR"]
    service = secrets["SERVICE_NAME"]
    branch = secrets["GIT_BRANCH"]
    url = clone_url(secrets)
    url_q = shlex.quote(url)
    app_q = shlex.quote(app)
    branch_q = shlex.quote(branch)
    service_q = shlex.quote(service)

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    print(f"Connecting to {secrets['DE_USER']}@{secrets['DE_HOST']} ...")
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
        # One remote script: ensure git checkout, pull, refresh dist UI, restart
        remote_script = f"""
set -euo pipefail
APP={app_q}
BRANCH={branch_q}
REPO={url_q}
SERVICE={service_q}

export DEBIAN_FRONTEND=noninteractive
command -v git >/dev/null || apt-get install -y -qq git
command -v node >/dev/null || {{
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -qq nodejs
}}

mkdir -p "$APP"
cd "$APP"

# Preserve runtime data + sticker assets across git updates
preserve() {{
  mkdir -p /tmp/drawing_board_preserve
  if [ -d data ]; then cp -a data /tmp/drawing_board_preserve/; fi
  if [ -d dist/assets ]; then
    mkdir -p /tmp/drawing_board_preserve/dist
    cp -a dist/assets /tmp/drawing_board_preserve/dist/
  fi
}}

restore() {{
  if [ -d /tmp/drawing_board_preserve/data ]; then
    rm -rf data
    cp -a /tmp/drawing_board_preserve/data .
  fi
  if [ -d /tmp/drawing_board_preserve/dist/assets ]; then
    mkdir -p dist
    rm -rf dist/assets
    cp -a /tmp/drawing_board_preserve/dist/assets dist/
  fi
  rm -rf /tmp/drawing_board_preserve
}}

if [ ! -d .git ]; then
  echo "==> First time: cloning $REPO into $APP"
  preserve
  # Clone into temp then move .git + tracked files over existing install
  rm -rf /tmp/drawing_board_clone
  git clone --branch "$BRANCH" --single-branch "$REPO" /tmp/drawing_board_clone
  # Keep existing untracked runtime dirs; replace code from clone
  command -v rsync >/dev/null || apt-get install -y -qq rsync
  rsync -a --delete \\
    --exclude data \\
    --exclude dist/assets \\
    --exclude node_modules \\
    --exclude .env \\
    /tmp/drawing_board_clone/ "$APP/"
  rm -rf /tmp/drawing_board_clone
  restore
else
  echo "==> Pulling latest $BRANCH from GitHub"
  preserve
  git remote set-url origin "$REPO" 2>/dev/null || git remote add origin "$REPO"
  git fetch --prune origin
  git checkout "$BRANCH"
  git reset --hard "origin/$BRANCH"
  restore
fi

echo "==> Sync public UI into dist/"
mkdir -p dist data/rooms
if [ -d public ]; then
  cp -a public/. dist/
fi

echo "==> npm install"
npm install --omit=dev --no-fund --no-audit --legacy-peer-deps

# Ensure systemd unit exists
if [ ! -f /etc/systemd/system/${{SERVICE}}.service ]; then
  cat > /etc/systemd/system/${{SERVICE}}.service << EOF
[Unit]
Description=Draw & Learn collaborative board
After=network.target

[Service]
Type=simple
WorkingDirectory=$APP
Environment=PORT=8788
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
fi

echo "==> Restart $SERVICE"
systemctl restart "$SERVICE"
sleep 1
systemctl --no-pager --full status "$SERVICE" | head -20
curl -s -o /dev/null -w "HTTP %{{http_code}}\\n" http://127.0.0.1:8788/draw.html || true
echo
echo "Commit: $(git rev-parse --short HEAD)"
echo "READY"
"""
        run(client, remote_script, timeout=900)
    finally:
        client.close()

    host = secrets["DE_HOST"]
    print()
    print("Server updated from GitHub.")
    print(f"  http://{host}:8788/draw.html?st=maya&role=admin")


if __name__ == "__main__":
    main()
