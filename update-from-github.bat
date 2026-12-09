@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ============================================
echo  Draw ^& Learn - server pulls from GitHub
echo ============================================
echo.
echo The VPS will git pull origin/main itself and restart.
echo.

where python >nul 2>&1
if errorlevel 1 (
  echo ERROR: python is not installed or not on PATH.
  exit /b 1
)

if not exist "deploy\secrets.env" (
  echo ERROR: deploy\secrets.env is missing.
  echo Copy deploy\secrets.env.example to deploy\secrets.env
  echo and set DE_PASS + GITHUB_TOKEN.
  exit /b 1
)

findstr /B /C:"GITHUB_TOKEN=ghp_" "deploy\secrets.env" >nul 2>&1
if errorlevel 1 (
  findstr /B /C:"GITHUB_TOKEN=github_pat_" "deploy\secrets.env" >nul 2>&1
  if errorlevel 1 (
    echo ERROR: GITHUB_TOKEN is missing in deploy\secrets.env
    exit /b 1
  )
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
echo [2/2] Connecting to server - fresh clone from GitHub + restart...
python deploy\server_pull_github.py --fresh
if errorlevel 1 (
  echo.
  echo ERROR: server update failed.
  exit /b 1
)

echo.
echo Done.
echo Teacher: http://217.114.43.234:8788/draw.html?st=maya&role=admin
echo Student: http://217.114.43.234:8788/draw.html?st=maya&role=student
endlocal
