@echo off
echo 🔐 Starting React Frontend with HTTPS...
echo.

echo 📝 Note: This will show a security warning in your browser.
echo    Click "Advanced" and "Proceed to localhost" to continue.
echo.

set HTTPS=true
npm start

pause
