# Deploy

## Update live site from GitHub

1. Copy `secrets.env.example` → `secrets.env` and set `DE_PASS`.
2. Double-click `update-from-github.bat` in the project root  
   (or run it from a terminal).

That script:

1. `git pull` from `origin/main`
2. Uploads `public/`, `server/`, and UI files to the VPS
3. Restarts the `drawing-board` systemd service

Live URL: `http://YOUR_HOST:8788/draw.html?st=maya&role=admin`

## Notes

- Sticker image assets (`dist/assets/drawing/items|thumbs`) stay on the server and are not re-uploaded every time.
- `secrets.env` is gitignored — never commit passwords.
