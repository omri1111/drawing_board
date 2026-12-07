"""
SSH to the VPS and make it git pull from GitHub, then restart drawing-board.

Used by update-from-github.bat — the server updates itself (needs GITHUB_TOKEN
for private repos).

Requires: pip install paramiko
Secrets: deploy/secrets.env
"""
from __future__ import annotations

import os
import re
import shlex
from pathlib import Path

import paramiko

SECRETS = Path(__file__).resolve().parent / "secrets.env"
DEFAULT_REPO = "https://github.com/omri1111/drawing_board.git"


def load_secrets() -> dict[str, str]:
    vals = {
        "DE_HOST": os.environ.get("DE_HOST", "217.114.43.234"),
        "DE_USER": os.environ.get("DE_USER", "root"),
        "DE_PASS": os.environ.get("DE_PASS", ""),
        "REMOTE_DIR": os.environ.get("REMOTE_DIR", "/opt/drawing_board"),
        "SERVICE_NAME": os.environ.get("SERVICE_NAME", "drawing-board"),
        "PORT": os.environ.get("PORT", "8788"),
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
        raise SystemExit("Missing DE_PASS in deploy/secrets.env")
    if not vals["GITHUB_TOKEN"]:
        raise SystemExit(
            "Missing GITHUB_TOKEN in deploy/secrets.env "
            "(required for private repo server-side pull)."
        )
    return vals


def clone_url(secrets: dict[str, str]) -> str:
    url = secrets["GIT_REPO"]
    token = secrets.get("GITHUB_TOKEN") or ""
    if token and "github.com" in url and "@" not in url:
        url = url.replace("https://", f"https://x-access-token:{token}@")
    return url


def redact(url: str) -> str:
    return re.sub(r"https://[^@]+@", "https://***@", url)


def run(client: paramiko.SSHClient, cmd: str, timeout: int = 900) -> str:
    print(">>", cmd.strip().splitlines()[0][:120])
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode(errors="replace")
    err = stderr.read().decode(errors="replace")
    code = stdout.channel.recv_exit_status()
    if out.strip():
        print(redact(out[-4000:]))
    if err.strip():
        print(redact(err[-2000:]))
    if code != 0:
        raise RuntimeError(f"remote command failed ({code})")
    return out


def main() -> None:
    secrets = load_secrets()
    app = secrets["REMOTE_DIR"]
    service = secrets["SERVICE_NAME"]
    branch = secrets["GIT_BRANCH"]
    port = secrets["PORT"]
    url = clone_url(secrets)
    safe_repo = secrets["GIT_REPO"]

    print(f"Connecting to {secrets['DE_USER']}@{secrets['DE_HOST']} ...")
    print(f"Server will pull: {safe_repo} ({branch})")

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
        remote_script = f"""
set -euo pipefail
APP={shlex.quote(app)}
BRANCH={shlex.quote(branch)}
REPO={shlex.quote(url)}
SERVICE={shlex.quote(service)}
PORT={shlex.quote(port)}
SAFE_REPO={shlex.quote(safe_repo)}

export DEBIAN_FRONTEND=noninteractive
command -v git >/dev/null || apt-get install -y -qq git
command -v node >/dev/null || {{
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -qq nodejs
}}
command -v rsync >/dev/null || apt-get install -y -qq rsync

mkdir -p "$APP"
cd "$APP"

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
  echo "==> First time: cloning $SAFE_REPO into $APP"
  preserve
  rm -rf /tmp/drawing_board_clone
  git clone --branch "$BRANCH" --single-branch "$REPO" /tmp/drawing_board_clone
  rsync -a --delete \\
    --exclude data \\
    --exclude dist/assets \\
    --exclude node_modules \\
    --exclude .env \\
    /tmp/drawing_board_clone/ "$APP/"
  rm -rf /tmp/drawing_board_clone
  restore
else
  echo "==> Pulling latest $BRANCH from GitHub ($SAFE_REPO)"
  preserve
  git remote set-url origin "$REPO" 2>/dev/null || git remote add origin "$REPO"
  git fetch --prune origin
  git checkout "$BRANCH"
  git reset --hard "origin/$BRANCH"
  restore
fi

# Keep origin URL tokenized for future pulls on the server itself
git remote set-url origin "$REPO"

echo "==> Sync public UI into dist/"
mkdir -p dist data/rooms
if [ -d public ]; then
  cp -a public/. dist/
fi

echo "==> npm install"
npm install --omit=dev --no-fund --no-audit --legacy-peer-deps

if [ ! -f /etc/systemd/system/${{SERVICE}}.service ]; then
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
fi

if command -v ufw >/dev/null; then
  ufw allow ${{PORT}}/tcp comment 'drawing-board' || true
fi

echo "==> Restart $SERVICE"
systemctl restart "$SERVICE"
sleep 1
systemctl --no-pager --full status "$SERVICE" | head -20
curl -s -o /dev/null -w "HTTP %{{http_code}}\\n" http://127.0.0.1:${{PORT}}/draw.html || true
echo
echo "Commit: $(git rev-parse --short HEAD)"
echo "READY"
"""
        run(client, remote_script, timeout=900)
    finally:
        client.close()

    host = secrets["DE_HOST"]
    port = secrets["PORT"]
    print()
    print("Server updated from GitHub.")
    print(f"  http://{host}:{port}/draw.html?st=maya&role=admin")
    print(f"  http://{host}:{port}/draw.html?st=maya&role=student")


if __name__ == "__main__":
    main()
