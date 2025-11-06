# International Payment System

A secure banking application for international payments with customer and employee portals.

## Features

### Security Features
- ✅ Password hashing and salting with bcrypt
- ✅ Input validation with RegEx patterns
- ✅ JWT authentication with secure sessions
- ✅ Rate limiting and CSRF protection
- ✅ XSS and SQL injection prevention
- ✅ Secure headers with Helmet.js
- ✅ Audit logging for security events

### Customer Portal
- User registration with validation
- Secure login system
- International payment creation
- Payment history tracking
- Real-time transaction status

### Employee Portal
- Employee authentication
- Transaction verification system
- SWIFT submission workflow
- Audit log management
- Statistics dashboard

## Technology Stack

### Backend
- Node.js with Express.js
- SQLite database
- JWT authentication
- bcrypt for password hashing
- Helmet.js for security headers
- Express-rate-limit for rate limiting

### Frontend
- React 19
- Material-UI (MUI)
- React Router for navigation
- Axios for API calls
- Context API for state management

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
copy env.example .env
```

4. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the root directory:
```bash
cd ..
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Quick Start

### Using Batch Files (Windows)

1. **Start Backend**: Double-click `start-backend.bat`
2. **Start Frontend**: Double-click `start-frontend.bat`

### Manual Start

1. Open two terminal windows
2. In first terminal: `cd backend && npm install && node server.js`
3. In second terminal: `npm install && npm start`

## Default Credentials

### Employee Login
- **Employee ID**: EMP001
- **Password**: Admin123!

### Customer Registration
- Create a new account through the registration form
- All inputs are validated with RegEx patterns

## API Endpoints

### Authentication
- `POST /api/auth/register` - Customer registration
- `POST /api/auth/login` - Customer login
- `POST /api/auth/employee/login` - Employee login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Payments
- `POST /api/payments` - Create payment
- `GET /api/payments/history` - Get payment history
- `GET /api/payments/:id` - Get specific payment
- `DELETE /api/payments/:id` - Cancel payment

### Employee
- `GET /api/employee/transactions` - Get all transactions
- `POST /api/employee/transactions/:id/verify` - Verify transaction
- `POST /api/employee/transactions/submit-to-swift` - Submit to SWIFT
- `GET /api/employee/statistics` - Get statistics

## Security Implementation

### Password Security
- Passwords are hashed using bcrypt with 12 salt rounds
- Strong password requirements enforced
- Password validation with RegEx patterns

### Input Validation
- All inputs validated with RegEx patterns
- XSS prevention through input sanitization
- SQL injection prevention with parameterized queries

### Authentication & Authorization
- JWT tokens with 24-hour expiration
- Role-based access control (customer/employee)
- Session management with secure cookies

### Rate Limiting
- 100 requests per 15 minutes per IP
- 5 failed login attempts before temporary lockout
- Separate rate limits for authentication endpoints

### Security Headers
- Helmet.js for security headers
- CORS configuration
- Content Security Policy
- HSTS headers for HTTPS

## Database Schema

### Tables
- `customers` - Customer information and credentials
- `employees` - Employee information and credentials
- `transactions` - Payment transactions
- `audit_log` - Security and action logging

## Testing the Application

### Customer Flow
1. Register a new customer account
2. Login with customer credentials
3. Create an international payment
4. View payment history
5. Cancel pending payments

### Employee Flow
1. Login with employee credentials (EMP001 / Admin123!)
2. View pending transactions
3. Verify transactions
4. Submit verified transactions to SWIFT
5. View statistics and audit logs

## Security Testing

The application includes comprehensive security measures:

1. **Password Security**: Test with weak passwords to see validation
2. **Input Validation**: Try special characters in input fields
3. **Rate Limiting**: Make multiple rapid requests
4. **Authentication**: Try accessing protected routes without login
5. **XSS Prevention**: Try script injection in text fields

## Production Deployment

### SSL/HTTPS Setup
1. Obtain SSL certificates
2. Update environment variables:
   - `SSL_CERT_PATH=/path/to/cert.pem`
   - `SSL_KEY_PATH=/path/to/key.pem`
3. Set `NODE_ENV=production`

### Environment Variables
```env
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://yourdomain.com
JWT_SECRET=your-super-secret-jwt-key
SESSION_SECRET=your-session-secret-key
```

## Demo Video

To create a demo video:

1. Use OBS Studio to record your screen
2. Demonstrate both customer and employee workflows
3. Show security features and validation
4. Upload as unlisted video to YouTube

## Troubleshooting

### Common Issues

1. **Backend won't start**: Check if port 5000 is available
2. **Frontend won't connect**: Ensure backend is running on port 5000
3. **Database errors**: Check if SQLite is properly initialized
4. **CORS errors**: Verify frontend URL in backend configuration

### Logs
- Backend logs are displayed in the terminal
- Check browser console for frontend errors
- Database logs are in the SQLite file

## Contributing

This is a university assignment project. Please follow the academic integrity guidelines.

## License

This project is for educational purposes only.