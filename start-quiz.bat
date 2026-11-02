@echo off
REM Church Quiz - double-click to start (Windows). Needs Node.js 20+ installed once from nodejs.org.
cd /d "%~dp0"
if not exist node_modules (
  echo Installing for the first time, please wait...
  call npm install || goto :error
)
if not exist .next\BUILD_ID (
  echo Preparing the app, please wait...
  call npm run build || goto :error
)
start "" http://localhost:3000/host
call npm start
goto :eof
:error
echo Something went wrong. Make sure Node.js is installed: https://nodejs.org
pause
