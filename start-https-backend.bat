@echo off
echo 🔐 Starting HTTPS Backend Server...
echo.

cd backend

echo 📁 Checking for SSL certificates...
if not exist "certs\server.key" (
    echo ❌ SSL certificates not found!
    echo 🔧 Generating SSL certificates...
    node generate-ssl-certs.js
    echo.
)

echo 🚀 Starting HTTPS server...
node https-server.js

pause
