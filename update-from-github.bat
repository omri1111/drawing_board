@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ============================================
echo  Draw ^& Learn - update server from GitHub
echo ============================================
echo.
echo 1^) git pull latest main on this PC
echo 2^) upload code to server 217.114.43.234
echo 3^) restart drawing-board service
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo ERROR: git is not installed or not on PATH.
  exit /b 1
)

where python >nul 2>&1
if errorlevel 1 (
  echo ERROR: python is not installed or not on PATH.
  exit /b 1
)

if not exist "deploy\secrets.env" (
  echo ERROR: deploy\secrets.env is missing.
  echo Copy deploy\secrets.env.example to deploy\secrets.env and set DE_PASS.
  exit /b 1
)

echo [1/3] Pulling latest main from GitHub...
git fetch origin
if errorlevel 1 (
  echo ERROR: git fetch failed. Sign in to GitHub / check network.
  exit /b 1
)
git pull --ff-only origin main
if errorlevel 1 (
  echo ERROR: git pull failed. Commit or stash local changes, then retry.
  exit /b 1
)

echo.
echo [2/3] Ensuring Python dependency paramiko...
python -c "import paramiko" 2>nul
if errorlevel 1 (
  python -m pip install --user paramiko
  if errorlevel 1 (
    echo ERROR: could not install paramiko.
    exit /b 1
  )
)

echo.
echo [3/3] Uploading to server and restarting...
python deploy\sync_to_server.py
if errorlevel 1 (
  echo ERROR: deploy failed.
  exit /b 1
)

echo.
echo Done.
echo Teacher: http://217.114.43.234:8788/draw.html?st=maya&role=admin
echo Student: http://217.114.43.234:8788/draw.html?st=maya&role=student
endlocal
