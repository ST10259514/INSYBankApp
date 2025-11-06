# Troubleshooting Guide

## Account Creation Not Working

### Step 1: Check Backend is Running

1. Open Command Prompt or PowerShell
2. Navigate to the project directory:
   ```bash
   cd C:\Users\Veeasha\Documents\react-project\my-react-app
   ```
3. Start the backend:
   ```bash
   cd backend
   npm install
   node server.js
   ```

You should see:
```
🚀 Server running on port 5000
🔒 Security features enabled
📊 Database initialized
```

### Step 2: Check Frontend is Running

1. Open a NEW Command Prompt or PowerShell window
2. Navigate to the project directory:
   ```bash
   cd C:\Users\Veeasha\Documents\react-project\my-react-app
   ```
3. Start the frontend:
   ```bash
   npm install
   npm start
   ```

### Step 3: Test Registration

1. Go to `http://localhost:3000`
2. Click "Register here" or go to `/customer/register`
3. Fill out the form with valid data:
   - Full Name: John Doe
   - ID Number: 1234567890123 (13 digits)
   - Account Number: ABC123456789 (8-20 alphanumeric)
   - Password: Password123! (must have uppercase, lowercase, number, special char)
   - Confirm Password: Password123!

### Common Issues and Solutions

#### Issue 1: "Cannot connect to backend"
**Solution**: Make sure backend is running on port 5000

#### Issue 2: "Validation failed"
**Solution**: Check that all fields meet the requirements:
- Full Name: 2-50 characters, letters only
- ID Number: Exactly 13 digits
- Account Number: 8-20 alphanumeric characters
- Password: At least 8 characters with uppercase, lowercase, number, and special character

#### Issue 3: "Customer already exists"
**Solution**: Use a different ID number or account number

#### Issue 4: Backend won't start
**Solution**: 
1. Delete `node_modules` folder in backend directory
2. Run `npm install` again
3. Try `node server.js`

### Debug Steps

1. **Check Browser Console**:
   - Press F12 in browser
   - Look for error messages in Console tab
   - Check Network tab for failed requests

2. **Check Backend Logs**:
   - Look at the terminal where backend is running
   - Check for error messages

3. **Test API Directly**:
   - Open `http://localhost:5000/api/health` in browser
   - Should return: `{"status":"OK","timestamp":"..."}`

### Quick Fix Commands

```bash
# Navigate to project
cd C:\Users\Veeasha\Documents\react-project\my-react-app

# Clean install backend
cd backend
rmdir /s node_modules
npm install
node server.js

# In new terminal - Clean install frontend
cd ..
rmdir /s node_modules
npm install
npm start
```

### Test Data for Registration

Use this exact data to test:
- **Full Name**: Test User
- **ID Number**: 1234567890123
- **Account Number**: TEST123456
- **Password**: TestPass123!
- **Confirm Password**: TestPass123!

### Still Not Working?

1. Check if any antivirus is blocking the ports
2. Try running as Administrator
3. Check Windows Firewall settings
4. Make sure no other application is using port 5000 or 3000
