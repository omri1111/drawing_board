@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ============================================
echo  Draw ^& Learn - server update from GitHub
echo ============================================
echo.
echo This tells your VPS to git pull from GitHub
echo and restart the live site. No local upload.
echo.

where python >nul 2>&1
if errorlevel 1 (
  echo ERROR: python is not installed or not on PATH.
  exit /b 1
)

if not exist "deploy\secrets.env" (
  echo ERROR: deploy\secrets.env is missing.
  echo Copy deploy\secrets.env.example to deploy\secrets.env and set DE_PASS.
  echo For a private GitHub repo, also set GITHUB_TOKEN.
  exit /b 1
)

echo [1/2] Ensuring Python dependency paramiko...
python -c "import paramiko" 2>nul
if errorlevel 1 (
  python -m pip install --user paramiko
  if errorlevel 1 (
    echo ERROR: could not install paramiko.
    exit /b 1
  )
)

echo.
echo [2/2] Connecting to server - git pull + restart...
python deploy\server_pull_github.py
if errorlevel 1 (
  echo.
  echo ERROR: server update failed.
  echo If SSH timed out, connect VPN first, then run this bat again.
  exit /b 1
)

echo.
echo Done. Server is on the latest GitHub main.
endlocal
