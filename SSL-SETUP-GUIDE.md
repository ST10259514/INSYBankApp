# SSL Setup Guide

This guide will help you set up SSL certificates for your International Payment System to run on HTTPS.

## 🔐 Development Setup (Self-Signed Certificates)

### Step 1: Generate SSL Certificates

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Generate self-signed certificates:
   ```bash
   node generate-ssl-certs.js
   ```

   This will create:
   - `certs/server.key` - Private key
   - `certs/server.crt` - Self-signed certificate

### Step 2: Start HTTPS Backend

**Option A: Using Batch File (Windows)**
```bash
# From the root directory
start-https-backend.bat
```

**Option B: Manual Start**
```bash
cd backend
node https-server.js
```

### Step 3: Start Frontend with HTTPS

The React development server needs to be configured for HTTPS:

1. Install HTTPS development certificate (one-time setup):
   ```bash
   npm install --save-dev https-localhost
   ```

2. Start React with HTTPS:
   ```bash
   HTTPS=true npm start
   ```

   Or on Windows:
   ```bash
   set HTTPS=true && npm start
   ```

### Step 4: Access Your Application

- **Frontend**: https://localhost:3000
- **Backend API**: https://localhost:5001
- **Health Check**: https://localhost:5001/api/health

## ⚠️ Browser Security Warnings

Since you're using self-signed certificates, browsers will show security warnings:

1. **Chrome/Edge**: Click "Advanced" → "Proceed to localhost (unsafe)"
2. **Firefox**: Click "Advanced" → "Accept the Risk and Continue"
3. **Safari**: Click "Show Details" → "visit this website"

This is normal for development and safe for localhost.

## 🚀 Production Setup (Real SSL Certificates)

For production deployment, you'll need real SSL certificates from a Certificate Authority (CA).

### Option 1: Let's Encrypt (Free)

1. **Using Certbot**:
   ```bash
   # Install certbot
   sudo apt-get install certbot
   
   # Generate certificate
   sudo certbot certonly --standalone -d yourdomain.com
   ```

2. **Update your server configuration**:
   ```javascript
   const sslOptions = {
     key: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/privkey.pem'),
     cert: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/fullchain.pem')
   };
   ```

### Option 2: Cloud Provider SSL

- **AWS**: Use AWS Certificate Manager (ACM)
- **Google Cloud**: Use Google-managed SSL certificates
- **Azure**: Use App Service managed certificates
- **Heroku**: SSL certificates are handled automatically

### Option 3: Commercial SSL Certificates

Purchase from providers like:
- DigiCert
- Comodo
- GlobalSign
- GoDaddy

## 🔧 Configuration Files

### Backend HTTPS Server
- **File**: `backend/https-server.js`
- **Port**: 5001 (HTTPS)
- **Redirect**: 5000 (HTTP → HTTPS)

### Frontend Configuration
- **File**: `src/contexts/AuthContext.js`
- **API URL**: `https://localhost:5001/api`

### Environment Variables

Create a `.env` file in the backend directory:

```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# SSL (Production)
SSL_KEY_PATH=/path/to/private.key
SSL_CERT_PATH=/path/to/certificate.crt

# Server
PORT=5001
NODE_ENV=production
```

## 🛠️ Troubleshooting

### Certificate Generation Issues

**OpenSSL not found**:
- **Windows**: Download from https://slproweb.com/products/Win32OpenSSL.html
- **Or use Git Bash** which includes OpenSSL

**Permission errors**:
```bash
# Linux/Mac
sudo chmod 600 certs/server.key
sudo chmod 644 certs/server.crt
```

### Connection Issues

**CORS errors**:
- Ensure frontend URL is in CORS origins
- Check that both frontend and backend use HTTPS

**Certificate errors**:
- Verify certificate files exist
- Check file permissions
- Ensure certificate is not expired

### Port Issues

**Port already in use**:
```bash
# Find process using port
netstat -ano | findstr :5001

# Kill process (Windows)
taskkill /PID <process_id> /F
```

## 📋 Security Checklist

- [ ] SSL certificates generated/installed
- [ ] HTTPS enabled on both frontend and backend
- [ ] HTTP traffic redirected to HTTPS
- [ ] CORS configured for HTTPS origins
- [ ] Security headers configured (Helmet.js)
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] Environment variables secured

## 🔄 Switching Between HTTP and HTTPS

### Development Mode (HTTP)
```bash
# Backend
cd backend
node mongodb-atlas.js

# Frontend
npm start
```

### Production Mode (HTTPS)
```bash
# Backend
cd backend
node https-server.js

# Frontend
HTTPS=true npm start
```

## 📞 Support

If you encounter issues:

1. Check the console logs for error messages
2. Verify all certificates are in place
3. Ensure ports are not blocked by firewall
4. Check that all URLs use HTTPS consistently

For production deployment, consider using a reverse proxy like Nginx or Apache to handle SSL termination.
