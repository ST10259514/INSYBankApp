@echo off
echo 🚀 Starting React Frontend...
echo.

echo 📋 Checking if port 3000 is available...
netstat -ano | findstr :3000
if %errorlevel% == 0 (
    echo ⚠️  Port 3000 is in use. Killing existing process...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do taskkill /PID %%a /F
    timeout /t 2 /nobreak >nul
)

echo.
echo ⚛️ Starting React app on port 3000...
echo.
npm start

pause