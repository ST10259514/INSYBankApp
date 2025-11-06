//backend\https-server.js
const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const ExpressBrute = require('express-brute');

// Import employee routes
const employeeRoutes = require('./routes/employee');

const app = express();
const PORT = 5000; // HTTPS port
const HTTP_PORT = 5001; // HTTP port for redirect

// MongoDB Atlas Connection String
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://Veeasha:Yeshara28!@insycluster.bbzz91a.mongodb.net/international-bank?retryWrites=true&w=majority&appName=INSYCluster';

if (!process.env.MONGODB_URI) {
  console.warn('⚠️  Warning: MONGODB_URI is not set as an environment variable. Falling back to the value in source (not recommended for production).');
}

let isConnected = false;

// SSL Certificate paths
const SSL_KEY_PATH = path.join(__dirname, 'certs', 'server.key');
const SSL_CERT_PATH = path.join(__dirname, 'certs', 'server.crt');

// Check if SSL certificates exist
if (!fs.existsSync(SSL_KEY_PATH) || !fs.existsSync(SSL_CERT_PATH)) {
  console.error('❌ SSL certificates not found!');
  console.error('Please run: node generate-ssl-certs.js');
  process.exit(1);
}

// Load SSL certificates
let sslOptions;
try {
  sslOptions = {
    key: fs.readFileSync(SSL_KEY_PATH),
    cert: fs.readFileSync(SSL_CERT_PATH)
  };
  console.log('✅ SSL certificates loaded successfully');
} catch (error) {
  console.error('❌ Failed to load SSL certificates:', error.message);
  process.exit(1);
}

// Connect to MongoDB Atlas
async function connectToMongoDB() {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    console.log('🔗 Connection string:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@'));

    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
    });

    console.log('✅ Successfully connected to MongoDB Atlas!');
    console.log('🗄️ Database: international-bank');
    isConnected = true;

    await initializeDatabase();

  } catch (error) {
    console.error('❌ MongoDB Atlas connection failed:', error.message);
    process.exit(1);
  }
}

// Initialize database with sample data
async function initializeDatabase() {
  try {
    const customerCount = await Customer.countDocuments();
    console.log(`Found ${customerCount} existing customers`);

    if (customerCount === 0) {
      console.log('📝 Creating sample customer for testing...');
      const sampleCustomer = new Customer({
        fullName: 'Test User',
        idNumber: '1234567890123',
        accountNumber: 'TEST123456',
        passwordHash: await bcrypt.hash('password123', 10)
      });
      await sampleCustomer.save();
      console.log('✅ Sample customer created successfully');
      console.log('   Account: TEST123456');
      console.log('   Password: password123');
    }

    console.log('🗄️ Database initialization complete');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

// MongoDB Schemas
const customerSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  idNumber: { type: String, required: true, unique: true, trim: true },
  accountNumber: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const transactionSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, required: true },
  recipientName: { type: String, required: true, trim: true },
  recipientAccount: { type: String, required: true, trim: true },
  swiftCode: { type: String, required: true, trim: true },
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

const Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema);
const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://localhost:3000'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://localhost:3000'],
      connectSrc: ["'self'", 'https://localhost:3000', 'wss://localhost:3000'],
      imgSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: [
    'https://localhost:3000', // <-- allow React dev server
    'https://localhost:3000',
    'https://localhost:3001'
  ],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

const bruteStore = new ExpressBrute.MemoryStore();
const bruteForce = new ExpressBrute(bruteStore, {
  freeRetries: 3,
  minWait: 5 * 60 * 1000,
  maxWait: 60 * 60 * 1000,
  lifetime: 24 * 60 * 60
});

function loginProtection(req, res, next) {
  loginLimiter(req, res, function () {
    const key = (req.body && req.body.accountNumber) ? req.body.accountNumber : req.ip;
    const bruteforceMiddleware = bruteForce.prevent.bind(bruteForce);
    bruteforceMiddleware(req, res, function (err) {
      if (err) {
        console.warn('🔒 Brute-force protection triggered for key:', key);
        return res.status(429).json({ error: 'Too many failed login attempts. Try again later.' });
      }
      next();
    });
  });
}

// Employee routes
app.use('/api/employees', employeeRoutes);

// Input validation patterns
const patterns = {
  fullName: /^[a-zA-Z\s]{2,50}$/,
  idNumber: /^[0-9]{10,15}$/,
  accountNumber: /^[A-Z0-9]{6,20}$/,
  swiftCode: /^[A-Z0-9]{3,15}$/
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'MongoDB Atlas Payment API is running with HTTPS',
    database: isConnected ? 'MongoDB Atlas Connected' : 'Disconnected',
    connection: isConnected ? 'Connected' : 'Failed',
    ssl: 'Enabled'
  });
});

// Test database connection
app.get('/api/test-db', async (req, res) => {
  try {
    if (!isConnected) {
      return res.status(503).json({
        status: 'ERROR',
        message: 'MongoDB Atlas not connected'
      });
    }

    const customerCount = await Customer.countDocuments();
    const transactionCount = await Transaction.countDocuments();
    const recentTransactions = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('amount currency recipientName createdAt');

    res.json({
      status: 'OK',
      message: 'MongoDB Atlas connection successful',
      customers: customerCount,
      transactions: transactionCount,
      recentTransactions: recentTransactions,
      database: 'MongoDB Atlas',
      ssl: 'Enabled'
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Database test failed',
      error: error.message
    });
  }
});

// Customer registration
app.post('/api/customers/register', async (req, res) => {
  try {
    const { fullName, idNumber, accountNumber, password } = req.body;

    if (!patterns.fullName.test(fullName)) {
      return res.status(400).json({ error: 'Invalid full name format' });
    }
    if (!patterns.idNumber.test(idNumber)) {
      return res.status(400).json({ error: 'Invalid ID number format' });
    }
    if (!patterns.accountNumber.test(accountNumber)) {
      return res.status(400).json({ error: 'Invalid account number format' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existingCustomer = await Customer.findOne({
      $or: [{ idNumber }, { accountNumber }]
    });

    if (existingCustomer) {
      return res.status(400).json({
        error: existingCustomer.idNumber === idNumber ?
          'ID number already registered' :
          'Account number already registered'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newCustomer = new Customer({
      fullName,
      idNumber,
      accountNumber,
      passwordHash
    });

    await newCustomer.save();

    res.status(201).json({
      message: 'Registration successful',
      customerId: newCustomer._id
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Customer login
app.post('/api/customers/login', loginProtection, async (req, res) => {
  try {
    const { accountNumber, password } = req.body;

    if (!accountNumber || !password) {
      return res.status(400).json({ error: 'Account number and password required' });
    }

    const customer = await Customer.findOne({ accountNumber });
    if (!customer) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, customer.passwordHash);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    res.status(200).json({
      message: 'Login successful',
      user: {
        id: customer._id,
        fullName: customer.fullName,
        accountNumber: customer.accountNumber
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Create payment
app.post('/api/payments/create', async (req, res) => {
  try {
    const { customerId, amount, currency, recipientName, recipientAccount, swiftCode } = req.body;

    console.log('🚀 Payment creation request:');
    console.log('   Customer ID:', customerId);
    console.log('   Amount:', amount);
    console.log('   Currency:', currency);
    console.log('   Recipient:', recipientName);
    console.log('   Account:', recipientAccount);
    console.log('   SWIFT:', swiftCode);

    if (!customerId) {
      return res.status(400).json({ error: 'Customer ID required' });
    }
    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount required' });
    }
    if (!currency || !['USD', 'EUR', 'GBP', 'ZAR'].includes(currency)) {
      return res.status(400).json({ error: 'Valid currency required' });
    }
    if (!recipientName || !patterns.fullName.test(recipientName)) {
      return res.status(400).json({ error: 'Invalid recipient name format' });
    }
    if (!recipientAccount || !patterns.accountNumber.test(recipientAccount)) {
      return res.status(400).json({ error: 'Invalid recipient account format' });
    }
    if (!swiftCode || !patterns.swiftCode.test(swiftCode)) {
      return res.status(400).json({ error: 'Invalid SWIFT code format' });
    }

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      console.log('❌ Invalid MongoDB ObjectId format:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID format' });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      console.log('❌ Customer not found:', customerId);
      return res.status(400).json({ error: 'Customer not found. Please login again.' });
    }

    console.log('✅ Customer found:', customer.fullName);

    const transaction = new Transaction({
      customerId,
      amount: parseFloat(amount),
      currency,
      recipientName,
      recipientAccount,
      swiftCode
    });

    await transaction.save();
    console.log('✅ Transaction saved to MongoDB Atlas:', transaction._id);

    res.status(201).json({
      message: 'Payment created successfully',
      transactionId: transaction._id,
      status: 'saved_to_mongodb_atlas'
    });

  } catch (error) {
    console.error('❌ Payment creation error:', error);
    res.status(500).json({ error: 'Payment creation failed' });
  }
});

// Get payment history
app.get('/api/payments/history/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ error: 'Invalid customer ID format' });
    }

    const transactions = await Transaction.find({ customerId })
      .sort({ createdAt: -1 });

    res.status(200).json({ transactions });

  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
});

// HTTP server for redirecting to HTTPS
const httpApp = express();
httpApp.use((req, res) => {
  res.redirect(301, `https://${req.headers.host.replace(/:\d+$/, '')}:${PORT}${req.url}`);
});

// Start servers
async function startServers() {
  await connectToMongoDB();

  // Start HTTPS server
  const httpsServer = https.createServer(sslOptions, app);
  httpsServer.listen(PORT, () => {
    console.log('');
    console.log('🔐 HTTPS Payment API Server Started!');
    console.log(`📡 HTTPS Server running on port ${PORT}`);
    console.log(`🗄️ MongoDB Atlas: ${isConnected ? 'Connected' : 'Disconnected'}`);
    console.log(`🔒 Security features enabled`);
    console.log(`🌐 Access via: https://localhost:${PORT}`);
    console.log(`📊 Ready for customer registrations!`);
    console.log('');
    console.log('🧪 Test endpoints:');
    console.log(`   Health: https://localhost:${PORT}/api/health`);
    console.log(`   Database: https://localhost:${PORT}/api/test-db`);
  });

  // Start HTTP server for redirects
  httpApp.listen(HTTP_PORT, () => {
    console.log(`🔄 HTTP redirect server running on port ${HTTP_PORT}`);
    console.log(`   Redirects all traffic to HTTPS`);
  });
}

startServers().catch(console.error);

module.exports = app;