//backend\routes\employee.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/*
Backend Routes

Austin Davis. (2024, July 17). MERN Tutorial: Ep 4 - Backend Routes [Video]. YouTube. https://www.youtube.com/watch?v=OZ_YRWQxKCE

GeeksforGeeks. (2024, June 29). Express Routing in MERN Stack - GeeksforGeeks. https://www.geeksforgeeks.org/mern/express-routing-in-mern-stack/

have_you_met_neel. (2024, June 28). Setting Up Protected Routes in a MERN Stack Application. Medium. https://medium.com/@neelriteshyadav/setting-up-protected-routes-in-a-mern-stack-application-a51c37a53762
*/

// Employee Schema
const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const Employee = mongoose.model('Employee', employeeSchema);

// Transaction Schema (for employee to view and verify)
const transactionSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, required: true },
  recipientName: { type: String, required: true, trim: true },
  recipientAccount: { type: String, required: true, trim: true },
  swiftCode: { type: String, required: true, trim: true },
  status: { type: String, enum: ['pending', 'verified', 'sent_to_swift', 'completed'], default: 'pending' },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  verifiedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const Transaction = mongoose.model('Transaction', transactionSchema);

// Input validation patterns
const patterns = {
  fullName: /^[a-zA-Z\s]{2,50}$/,
  employeeId: /^[A-Z0-9]{6,20}$/,
  department: /^[a-zA-Z\s]{2,30}$/
};

// Employee registration (for admin use)
router.post('/register', async (req, res) => {
  try {
    const { employeeId, fullName, department, password } = req.body;

    // Input validation
    if (!patterns.employeeId.test(employeeId)) {
      return res.status(400).json({ error: 'Invalid employee ID format' });
    }
    if (!patterns.fullName.test(fullName)) {
      return res.status(400).json({ error: 'Invalid full name format' });
    }
    if (!patterns.department.test(department)) {
      return res.status(400).json({ error: 'Invalid department format' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if employee already exists
    const existingEmployee = await Employee.findOne({ employeeId });
    if (existingEmployee) {
      return res.status(400).json({ error: 'Employee ID already registered' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create new employee
    const newEmployee = new Employee({
      employeeId,
      fullName,
      department,
      passwordHash
    });

    await newEmployee.save();

    res.status(201).json({
      message: 'Employee registration successful',
      employeeId: newEmployee.employeeId
    });

  } catch (error) {
    console.error('Employee registration error:', error);
    res.status(500).json({ error: 'Employee registration failed' });
  }
});

// Employee login
router.post('/login', async (req, res) => {
  try {
    const { employeeId, password } = req.body;

    if (!employeeId || !password) {
      return res.status(400).json({ error: 'Employee ID and password required' });
    }

    // Find employee
    const employee = await Employee.findOne({ employeeId, isActive: true });
    if (!employee) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, employee.passwordHash);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    res.status(200).json({
      message: 'Login successful',
      employee: {
        id: employee._id,
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        department: employee.department
      }
    });

  } catch (error) {
    console.error('Employee login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get all pending transactions (for employee dashboard)
router.get('/transactions/pending', async (req, res) => {
  try {
    const pendingTransactions = await Transaction.find({ status: 'pending' })
      .populate('customerId', 'fullName accountNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({ transactions: pendingTransactions });

  } catch (error) {
    console.error('Get pending transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch pending transactions' });
  }
});

// Verify a transaction (employee verifies and forwards to SWIFT)
router.put('/transactions/:transactionId/verify', async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { employeeId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(transactionId)) {
      return res.status(400).json({ error: 'Invalid transaction ID format' });
    }

    // Find the transaction
    const transaction = await Transaction.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ error: 'Transaction already processed' });
    }

    // Find the employee
    const employee = await Employee.findOne({ employeeId, isActive: true });
    if (!employee) {
      return res.status(400).json({ error: 'Invalid employee' });
    }

    // Update transaction status
    transaction.status = 'verified';
    transaction.verifiedBy = employee._id;
    transaction.verifiedAt = new Date();
    await transaction.save();

    res.status(200).json({
      message: 'Transaction verified successfully',
      transactionId: transaction._id,
      verifiedBy: employee.fullName,
      verifiedAt: transaction.verifiedAt
    });

  } catch (error) {
    console.error('Verify transaction error:', error);
    res.status(500).json({ error: 'Failed to verify transaction' });
  }
});

// Submit verified transactions to SWIFT
router.post('/transactions/submit-to-swift', async (req, res) => {
  try {
    const { employeeId, transactionIds } = req.body;

    if (!Array.isArray(transactionIds) || transactionIds.length === 0) {
      return res.status(400).json({ error: 'Transaction IDs array required' });
    }

    // Find the employee
    const employee = await Employee.findOne({ employeeId, isActive: true });
    if (!employee) {
      return res.status(400).json({ error: 'Invalid employee' });
    }

    // Update all transactions to sent_to_swift status
    const result = await Transaction.updateMany(
      {
        _id: { $in: transactionIds },
        status: 'verified'
      },
      {
        status: 'sent_to_swift',
        verifiedBy: employee._id,
        verifiedAt: new Date()
      }
    );

    res.status(200).json({
      message: `${result.modifiedCount} transactions submitted to SWIFT successfully`,
      submittedCount: result.modifiedCount,
      submittedBy: employee.fullName
    });

  } catch (error) {
    console.error('Submit to SWIFT error:', error);
    res.status(500).json({ error: 'Failed to submit transactions to SWIFT' });
  }
});

// Get all transactions (for employee dashboard)
router.get('/transactions/all', async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let query = {};
    if (status) {
      query.status = status;
    }

    const transactions = await Transaction.find(query)
      .populate('customerId', 'fullName accountNumber')
      .populate('verifiedBy', 'fullName employeeId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      transactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get all transactions error:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Get employee dashboard stats
router.get('/dashboard/stats', async (req, res) => {
  try {
    const stats = await Transaction.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    const totalTransactions = await Transaction.countDocuments();
    const totalAmount = await Transaction.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.status(200).json({
      statusBreakdown: stats,
      totalTransactions,
      totalAmount: totalAmount[0]?.total || 0
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

module.exports = router;