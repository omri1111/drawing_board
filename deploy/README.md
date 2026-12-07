# Deploy

## Update live site from GitHub

1. Keep `secrets.env` filled in (see `secrets.env.example`)
2. Double-click `update-from-github.bat`

Flow:

1. `git pull` on your PC (uses your GitHub login — works with private repos)
2. Uploads code to `217.114.43.234`
3. Restarts `drawing-board` on port **8788**

Live:

- Teacher: `http://217.114.43.234:8788/draw.html?st=maya&role=admin`
- Student: `http://217.114.43.234:8788/draw.html?st=maya&role=student`

## First install / full assets

```bat
python deploy\sync_to_server.py --with-assets
```

Sticker images are large; normal updates skip re-uploading them.

## Notes

- Kitchen already uses port 8787; drawing board uses **8788**
- `secrets.env` is gitignored — never commit passwords
