# Deploy

## Update live server from GitHub (server pulls itself)

1. Fill `secrets.env` (from `secrets.env.example`):
   - `DE_HOST` / `DE_USER` / `DE_PASS` — SSH to the VPS
   - `GITHUB_TOKEN` — PAT with **Contents: Read** on `drawing_board`
2. Double-click `update-from-github.bat`

What happens:

1. Your PC SSHs to `217.114.43.234`
2. Server runs `git fetch` + `git reset --hard origin/main` (or `--fresh` clone)
3. Copies `public/` → `dist/`, downloads sticker gallery from GitHub Release `gallery-v1`, `npm install`, restarts `drawing-board`

Live:

- Teacher: `http://217.114.43.234:8788/draw.html?st=maya&role=admin`
- Student: `http://217.114.43.234:8788/draw.html?st=maya&role=student`

## Notes

- Sticker gallery (~130MB) is published as GitHub Release `gallery-v1` / `drawing-assets.tar.gz` (too large for a reliable git push)
- On deploy, the server downloads that release into `dist/assets/drawing`
- Room data (`data/`) is preserved across soft updates
- `secrets.env` is gitignored — never commit tokens or passwords
