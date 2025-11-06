@echo off
echo 🚀 Starting Complete International Bank Payment System...
echo.

echo 📋 Step 1: Starting Backend Server...
start "Backend Server" cmd /k "cd my-react-app\backend && node simple-mongodb-server.js"

echo ⏳ Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo 📋 Step 2: Starting Frontend...
start "Frontend" cmd /k "cd my-react-app && npm start"

echo.
echo ✅ Both servers should be starting now!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🗄️ Backend: http://localhost:5010
echo.
echo Press any key to close this window...
pause >nul