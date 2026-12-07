# Deploy

## Update live server from GitHub (server pulls itself)

1. Fill `secrets.env` (from `secrets.env.example`):
   - `DE_HOST` / `DE_USER` / `DE_PASS` — SSH to the VPS
   - `GITHUB_TOKEN` — PAT with **Contents: Read** on `drawing_board`
2. Double-click `update-from-github.bat`

What happens:

1. Your PC SSHs to `217.114.43.234`
2. Server runs `git fetch` + `git reset --hard origin/main`
3. Copies `public/` → `dist/`, `npm install`, restarts `drawing-board`

Live:

- Teacher: `http://217.114.43.234:8788/draw.html?st=maya&role=admin`
- Student: `http://217.114.43.234:8788/draw.html?st=maya&role=student`

## Notes

- Sticker assets (`dist/assets/drawing`) and room data (`data/`) are preserved
- `secrets.env` is gitignored — never commit tokens or passwords
