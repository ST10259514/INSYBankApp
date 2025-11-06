@echo off
echo 🚀 Starting International Bank Payment System...
echo.

echo 📋 Checking if port 5010 is available...
netstat -ano | findstr :5010
if %errorlevel% == 0 (
    echo ⚠️  Port 5010 is in use. Killing existing process...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5010') do taskkill /PID %%a /F
    timeout /t 2 /nobreak >nul
)

echo.
echo 🗄️ Starting MongoDB Atlas server on port 5010...
echo.
node simple-mongodb-server.js

pause
