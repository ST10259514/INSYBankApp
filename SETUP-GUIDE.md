**Complete Setup Guide - International Payment System (Updated For POE Part3)**

**🚀 EVERYTHING YOU NEED TO DO:**

**Step 1: Install Backend Dependencies**

Open Command Prompt or PowerShell and run:

cd C:\\Users\\Veeasha\\Documents\\react-project\\my-react-app\\backend

npm install

**Step 2: Generate SSL Certificates (Backend HTTPS)**

If you haven't already generated SSL certificates:

node generate-ssl-certs.js

- This creates server.cert and server.key in your backend folder.

🔒 **Note:** This uses self-signed certificates. Your browser may warn you that the connection is not private - this is expected for local development.

**Step 3: Start Backend HTTPS Server**

node https-server.js

**You should see:**

✅ SSL certificates loaded successfully

📡 HTTPS Server running on port 5000

🔒 Security features enabled

🗄️ MongoDB Atlas: Connected

- Access backend API at: <https://localhost:5000>
- Test endpoints:
  - Health: <https://localhost:5000/api/health>
  - Database: <https://localhost:5000/api/test-db>

⚠️ Browser Warning: Proceed to localhost (unsafe) to continue.

**Step 4: Install Frontend Dependencies**

Open a **new terminal** and run:

cd C:\\Users\\Veeasha\\Documents\\react-project\\my-react-app

npm install

**Step 5: Start Frontend in HTTPS Mode**

In the same terminal, run:

set HTTPS=true && npm start

- React dev server will start on: <https://localhost:3000>
- Chrome/Edge may show **"Your connection is not private"** because it uses self-signed certs. Click **Advanced → Proceed to localhost (unsafe)**.

Optional: Use [mkcert](https://github.com/FiloSottile/mkcert) to generate trusted local certificates to remove warnings.

**🎯 TEST THE APPLICATION:**

**Test Customer Registration**

- Go to <https://localhost:3000>
- Click "Register here"
- Test data:
  - **Full Name**: John Doe
  - **ID Number**: 1234567890123
  - **Account Number**: ABC123456
  - **Password**: Password123!
  - **Confirm Password**: Password123!

**Test Employee Login**

- Go to <https://localhost:3000/employee/login>
- Use credentials:
  - **Employee ID**: EMP001
  - **Password**: Admin123!

**🔧 IF YOU GET ERRORS:**

**Cannot connect to backend**

- Backend might not be running on port 5000
- Check backend logs for SSL load messages

**Module not found**

- Run npm install in both backend and frontend directories
- Delete node_modules and reinstall if needed

**Port already in use**

- Close other applications using ports 3000 or 5000
- Restart your computer if necessary

**📁 WHAT YOU HAVE NOW:**

✅ Backend API with HTTPS and all security features  
✅ React Frontend running on HTTPS  
✅ MongoDB Atlas connection  
✅ Customer & Employee portals  
✅ Authentication, input validation, rate limiting  
✅ Local development with SSL certificates

**🚨 QUICK START**

- Double-click start-everything.bat (if configured) to install dependencies and start both servers
- Or follow manual steps above