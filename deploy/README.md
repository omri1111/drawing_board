# Deploy

## Update the live server from GitHub

1. Copy `secrets.env.example` → `secrets.env`
2. Set `DE_PASS` (SSH password for the VPS)
3. If the GitHub repo is **private**, set `GITHUB_TOKEN` (PAT with repo read)
4. Double-click `update-from-github.bat` in the project root

What it does:

1. SSH into the VPS
2. `git pull` / `git reset --hard origin/main` on the server
3. Copies `public/` → `dist/` for the UI
4. `npm install` + restarts `drawing-board`

Your PC does **not** upload app files — the server updates itself from GitHub.

Live URL: `http://YOUR_HOST:8788/draw.html?st=maya&role=admin`

## Notes

- Sticker assets (`dist/assets/drawing`) and room data (`data/`) are preserved across updates.
- `secrets.env` is gitignored — never commit passwords or tokens.
