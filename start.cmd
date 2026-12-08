@echo off
setlocal
cd /d "%~dp0"
set "PY=python"
if exist ".venv\Scripts\python.exe" set "PY=.venv\Scripts\python.exe"
"%PY%" -c "import flask" 2>nul
if errorlevel 1 (
  echo Install Python and Flask using the instructions in README.md.
  pause
  exit /b 1
)
if not exist "dist\index.html" (
  if not exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ci --ignore-scripts
    if errorlevel 1 goto failed
  )
  call npm.cmd run build
  if errorlevel 1 goto failed
)
"%PY%" server.py --open --port 0
if errorlevel 1 goto failed
exit /b 0

:failed
echo Field Lab could not start. See the error above.
pause
exit /b 1
