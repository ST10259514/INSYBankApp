@echo off
echo 🔐 Starting Complete HTTPS Application...
echo.

echo 📁 Checking SSL certificates...
cd backend
if not exist "certs\server.key" (
    echo ❌ SSL certificates not found!
    echo 🔧 Generating SSL certificates...
    node generate-ssl-certs.js
    echo.
)

echo 🚀 Starting HTTPS Backend Server...
start "HTTPS Backend" cmd /k "node https-server.js"

echo ⏳ Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo 🌐 Starting HTTPS Frontend...
cd ..
start "HTTPS Frontend" cmd /k "set HTTPS=true && npm start"

echo.
echo ✅ Both servers are starting!
echo.
echo 📱 Access your application at:
echo    Frontend: https://localhost:3000
echo    Backend:  https://localhost:5001
echo.
echo ⚠️  Browser will show security warnings - this is normal for development.
echo    Click "Advanced" and "Proceed to localhost" to continue.
echo.

pause
