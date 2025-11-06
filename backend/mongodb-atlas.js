//backend\mongodb-atlas.js
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const ExpressBrute = require('express-brute');
const { router: employeeRoutes, Employee } = require('./routes/employee');// Import employee routes

//www.mongodb.com. (n.d.). Connect to Your Cluster — MongoDB Atlas. [online] Available at: https://www.mongodb.com/docs/atlas/tutorial/connect-to-your-cluster/.
//www.mongodb.com. (n.d.). Connect to Your Cluster — MongoDB Atlas. [online] Available at: https://www.mongodb.com/docs/atlas/tutorial/connect-to-your-cluster/.
//‌Youtu.be. (2025). Available at: https://youtu.be/2-6K-TMA-nw?si=H6D2aSGrqmYoWtSY CodeRadiance [Accessed 10 Oct. 2025].
//Dansimp (2023). Quickly configure for ransomware prevention in your organization to help stop ransomware cybercriminals. [online] learn.microsoft.com. Available at: https://learn.microsoft.com/en-us/security/ransomware/protect-against-ransomware.
//Dansimp (2023). Quickly configure for ransomware prevention in your organization to help stop ransomware cybercriminals. [online] learn.microsoft.com. Available at: https://learn.microsoft.com/en-us/security/ransomware/protect-against-ransomware.

const app = express();
const PORT = 5000;

// MongoDB Atlas Connection String - prefer using environment variable in production
// Move your credentials to environment variables to avoid committing them to source control.
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://Veeasha:Yeshara28!@insycluster.bbzz91a.mongodb.net/international-bank?retryWrites=true&w=majority&appName=INSYCluster';

if (!process.env.MONGODB_URI) {
  console.warn('⚠️  Warning: MONGODB_URI is not set as an environment variable. Falling back to the value in source (not recommended for production).');
}

let isConnected = false;

// Connect to MongoDB Atlas
async function connectToMongoDB() {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    console.log('🔗 Connection string:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Hide credentials

    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 30000, // 30 seconds timeout
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
    });

    console.log('✅ Successfully connected to MongoDB Atlas!');
    console.log('🗄️ Database: international-bank');
    isConnected = true;

    // Initialize database with sample data
    await initializeDatabase();

  } catch (error) {
    console.error('  MongoDB Atlas connection failed:');
    console.error('Error:', error.message);
    console.error('');
    console.error('🔧 Troubleshooting steps:');
    console.error('1. Check your internet connection');
    console.error('2. Verify IP whitelist in MongoDB Atlas');
    console.error('3. Check if password is correct');
    console.error('4. Ensure cluster is running');
    console.error('');
    console.error('   To whitelist your IP:');
    console.error('   - Go to MongoDB Atlas Dashboard');
    console.error('   - Click "Network Access"');
    console.error('   - Add your current IP or 0.0.0.0/0 for all IPs');

    process.exit(1); // Exit if can't connect to Atlas
  }
}

// Initialize database with sample data
async function initializeDatabase() {
  try {
    const customerCount = await Customer.countDocuments();
    console.log(`Found ${customerCount} existing customers`);

    if (customerCount === 0) {
      console.log(' Creating sample customer for testing...');
      const sampleCustomer = new Customer({
        fullName: 'Test User',
        idNumber: '1234567890123',
        accountNumber: 'TEST123456',
        passwordHash: await bcrypt.hash('password123', 10)
      });
      await sampleCustomer.save();
      console.log(' Sample customer created successfully');
      console.log('   Account: TEST123456');
      console.log('   Password: password123');
    }

    console.log('🗄️ Database initialization complete');

    // Create a default employee if none exist
    const Employee = require('./routes/employee').Employee || mongoose.model('Employee');

    const existingEmployees = await Employee.countDocuments();
    if (existingEmployees === 0) {
      console.log('👨‍💼 Creating default employee account...');
      const bcrypt = require('bcryptjs');
      const passwordHash = await bcrypt.hash('Admin123!', 10);

      await Employee.create({
        employeeId: 'EMP001',
        fullName: 'Admin User',
        department: 'Payments',
        passwordHash
      });

      console.log('✅ Default employee created: EMP001 / Admin123!');
    }


  } catch (error) {
    console.error(' Database initialization error:', error);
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

// Reuse compiled models if they already exist (prevents OverwriteModelError in dev/hot-reload)
const Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema);
const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);

// Middleware
// Enable helmet with a permissive CSP for local development that allows the CRA dev server.
// Tighten these directives for production to match your deployed frontend origin.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'http://localhost:3000'],
      styleSrc: ["'self'", "'unsafe-inline'", 'http://localhost:3000'],
      connectSrc: ["'self'", 'http://localhost:3000', 'ws://localhost:3000'],
      imgSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Login-specific rate limiter (stricter)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit to 5 login attempts per IP per window
  message: { error: 'Too many login attempts from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Express-Brute for account-level brute-force protection
// Uses in-memory store for development; use a persistent store (Redis/Mongo) in production.
// Use the MemoryStore provided by express-brute for development/testing
const bruteStore = new ExpressBrute.MemoryStore();
const bruteForce = new ExpressBrute(bruteStore, {
  freeRetries: 3,
  minWait: 5 * 60 * 1000, // 5 minutes
  maxWait: 60 * 60 * 1000, // 1 hour
  lifetime: 24 * 60 * 60 // 1 day
});

// Helper middleware to combine loginLimiter and ExpressBrute on the login route
function loginProtection(req, res, next) {
  // First apply IP-based rate limiter
  loginLimiter(req, res, function () {
    // Then apply account-level brute force based on accountNumber
    // Use the accountNumber (or IP if missing) as the key for ExpressBrute
    const key = (req.body && req.body.accountNumber) ? req.body.accountNumber : req.ip;
    // Attach a custom failCallback to give a consistent response
    const bruteforceMiddleware = bruteForce.prevent.bind(bruteForce);
    // express-brute's middleware uses req, res, next and relies on req.ip by default.
    // We wrap and use req.session-like key via options if needed; for now use default behaviour.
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
    message: 'MongoDB Atlas Payment API is running',
    database: isConnected ? 'MongoDB Atlas Connected' : 'Disconnected',
    connection: isConnected ? 'Connected' : 'Failed'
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
      database: 'MongoDB Atlas'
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

    // Input validation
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

    // Check if customer already exists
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

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create new customer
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

    // Find customer
    const customer = await Customer.findOne({ accountNumber });
    if (!customer) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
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

    // Input validation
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

    // Validate customer ID format
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      console.log('❌ Invalid MongoDB ObjectId format:', customerId);
      return res.status(400).json({ error: 'Invalid customer ID format' });
    }

    // Check if customer exists
    const customer = await Customer.findById(customerId);
    if (!customer) {
      console.log('❌ Customer not found:', customerId);
      return res.status(400).json({ error: 'Customer not found. Please login again.' });
    }

    console.log('✅ Customer found:', customer.fullName);

    // Create transaction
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

// Start server
async function startServer() {
  await connectToMongoDB();

  app.listen(PORT, () => {
    console.log('');
    console.log('🚀 MongoDB Atlas Payment API Server Started!');
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🗄️ MongoDB Atlas: ${isConnected ? 'Connected' : 'Disconnected'}`);
    console.log(`🔒 Security features enabled`);
    console.log(`🌐 Access via: http://localhost:${PORT}`);
    console.log(`📊 Ready for customer registrations!`);
    console.log('');
    console.log('🧪 Test endpoints:');
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Database: http://localhost:${PORT}/api/test-db`);
  });
}

startServer().catch(console.error);

module.exports = app;