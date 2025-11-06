//src\App.js
import React, { useState, useEffect } from 'react';
import './App.css';
import EmployeeLogin from './pages/EmployeeLogin';
import EmployeeDashboard from './pages/EmployeeDashboard';

//--Salting Hashing Sriramya, P. and Karthika, R.A., 2015. Providing password security by salted password hashing using bcrypt algorithm. ARPN journal of engineering and applied sciences, 10(13), pp.5551-5556.

/*
setting up the app.js file

How to start main index.js from my package.json file. (n.d.). Stack Overflow. https://stackoverflow.com/questions/53890273/how-to-start-main-index-js-from-my-package-json-file

Dupont, K. (2022, December 20). About index.js Files.. DEV Community. https://dev.to/kristiandupont/about-indexjs-files-1iho

Youtu.be. (2025). Available at: https://youtu.be/2-6K-TMA-nw?si=H6D2aSGrqmYoWtSY CodeRadiance [Accessed 10 Oct. 2025].
*/

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [isEmployee, setIsEmployee] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Customer login form state
  const [loginData, setLoginData] = useState({
    username: '',
    accountNumber: '',
    password: ''
  });

  // Customer registration form state
  const [registerData, setRegisterData] = useState({
    fullName: '',
    idNumber: '',
    accountNumber: '',
    password: '',
    confirmPassword: ''
  });

  // Payment form state
  const [paymentData, setPaymentData] = useState({
    amount: '',
    currency: 'USD',
    recipientName: '',
    recipientAccount: '',
    swiftCode: ''
  });

  // Payment history state
  const [paymentHistory, setPaymentHistory] = useState([]);

  // Check if user is already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem('customer');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setCurrentPage('customer-dashboard');
    }
  }, []);

  // Real customer registration
  const handleRegister = async (formData) => {
    setLoading(true);
    setError('');

    try {
      console.log('Attempting to register customer...');
      const response = await fetch('https://localhost:5000/api/customers/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      console.log('Registration response:', response);

      const data = await response.json();

      if (response.ok) {
        alert('Registration successful! Please login.');
        setCurrentPage('customer-login');
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (error) {
      setError('Network error. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Real customer login
  const handleLogin = async (formData) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://localhost:5000/api/customers/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        const customerData = {
          ...data.user,
          type: 'customer',
          token: data.token
        };
        setUser(customerData);
        localStorage.setItem('customer', JSON.stringify(customerData));
        setCurrentPage('customer-dashboard');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setEmployee(null);
    setIsEmployee(false);
    localStorage.removeItem('customer');
    localStorage.removeItem('employee');
    setCurrentPage('home');
  };

  const handleEmployeeLogin = (employeeData) => {
    setEmployee(employeeData);
    setIsEmployee(true);
    localStorage.setItem('employee', JSON.stringify(employeeData));
    setCurrentPage('employee-dashboard');
  };

  const handleEmployeeLogout = () => {
    setEmployee(null);
    setIsEmployee(false);
    localStorage.removeItem('employee');
    setCurrentPage('home');
  };

  // Create payment transaction
  const handleCreatePayment = async (formData) => {
    setLoading(true);
    setError('');

    try {
      const paymentData = {
        ...formData,
        customerId: user.id
      };

      console.log('🚀 Sending payment data:', paymentData);
      console.log('👤 User object:', user);
      console.log('🆔 User ID type:', typeof user.id, 'Value:', user.id);

      const response = await fetch('https://localhost:5000/api/payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData)
      });

      console.log('📡 Payment response status:', response.status);

      const data = await response.json();
      console.log('📋 Payment response data:', data);

      if (response.ok) {
        alert('Payment transaction created successfully!');
        // Refresh payment history
        fetchPaymentHistory();
        // Reset form
        setPaymentData({
          amount: '',
          currency: 'USD',
          recipientName: '',
          recipientAccount: '',
          swiftCode: ''
        });
      } else {
        console.error('❌ Payment creation failed:', data);
        setError(data.error || 'Payment creation failed');
      }
    } catch (error) {
      console.error('❌ Payment creation error:', error);
      setError('Network error. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch payment history
  const fetchPaymentHistory = async () => {
    if (!user) return;

    try {
      const response = await fetch(`https://localhost:5000/api/payments/history/${user.id}`);
      const data = await response.json();

      if (response.ok) {
        setPaymentHistory(data.transactions || []);
      } else {
        console.error('Failed to fetch payment history:', data.error);
      }
    } catch (error) {
      console.error('Network error fetching payment history:', error);
    }
  };

  // Load payment history when user logs in
  useEffect(() => {
    if (user && user.type === 'customer') {
      fetchPaymentHistory();
    }
  }, [user]);

  // Home page
  if (currentPage === 'home') {
    return (
      <div className="banking-app">
        <div className="banking-header">
          <div className="header-content">
            <div className="bank-logo">International Bank</div>
            <div style={{ color: '#666', fontSize: '0.9rem' }}>
              Secure • Reliable • Global
            </div>
          </div>
        </div>

        <div className="main-content">
          <div className="home-container fade-in-up">
            <h1 className="home-title">International Payment System</h1>
            <p className="home-subtitle">
              Secure, fast, and reliable international money transfers
            </p>

            <div className="portal-grid">
              <div className="portal-card fade-in-up">
                <span className="portal-icon">👤</span>
                <h3 className="portal-title">Customer Portal</h3>
                <p className="portal-description">
                  Make international payments, track transactions, and manage your account securely.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  <button
                    onClick={() => setCurrentPage('customer-login')}
                    className="btn btn-primary"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setCurrentPage('customer-register')}
                    className="btn btn-secondary"
                  >
                    Register
                  </button>
                </div>
              </div>

              <div className="portal-card fade-in-up">
                <span className="portal-icon">👨‍💼</span>
                <h3 className="portal-title">Employee Portal</h3>
                <p className="portal-description">
                  Verify transactions, process payments, and manage the international payment system.
                </p>
                <button
                  onClick={() => setCurrentPage('employee-login')}
                  className="btn btn-primary"
                >
                  Employee Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Customer login page
  if (currentPage === 'customer-login') {
    const handleLoginSubmit = (e) => {
      e.preventDefault();
      handleLogin(loginData);
    };

    return (
      <div className="banking-app">
        <div className="banking-header">
          <div className="header-content">
            <div className="bank-logo">International Bank</div>
            <button
              onClick={() => setCurrentPage('home')}
              className="btn btn-outline"
            >
              ← Back to Home
            </button>
          </div>
        </div>

        <div className="main-content">
          <div className="banking-card form-container fade-in-up">
            <h2 className="form-title">Customer Login</h2>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: '2rem' }}>
              Access your secure banking portal
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-input"
                  value={loginData.username}
                  onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Account Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={loginData.accountNumber}
                  onChange={(e) => setLoginData({ ...loginData, accountNumber: e.target.value })}
                  placeholder="Enter your account number"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: '100%', marginBottom: '1rem' }}
              >
                {loading ? 'Logging in...' : 'Login to Account'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <p style={{ color: '#666', marginBottom: '1rem' }}>Don't have an account?</p>
              <button
                onClick={() => setCurrentPage('customer-register')}
                className="btn btn-secondary"
              >
                Create New Account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Customer registration page
  if (currentPage === 'customer-register') {
    const handleRegisterSubmit = (e) => {
      e.preventDefault();

      if (registerData.password !== registerData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      const { confirmPassword, ...formData } = registerData;
      handleRegister(formData);
    };

    return (
      <div className="banking-app">
        <div className="banking-header">
          <div className="header-content">
            <div className="bank-logo">International Bank</div>
            <button
              onClick={() => setCurrentPage('home')}
              className="btn btn-outline"
            >
              ← Back to Home
            </button>
          </div>
        </div>

        <div className="main-content">
          <div className="banking-card form-container fade-in-up">
            <h2 className="form-title">Create Your Account</h2>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: '2rem' }}>
              Join thousands of customers who trust us with their international payments
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleRegisterSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={registerData.fullName}
                  onChange={(e) => setRegisterData({ ...registerData, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  required
                />
                <small style={{ color: '#666', fontSize: '0.875rem' }}>
                  2-50 characters, letters, spaces, hyphens, and apostrophes only
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">ID Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={registerData.idNumber}
                  onChange={(e) => setRegisterData({ ...registerData, idNumber: e.target.value })}
                  placeholder="Enter your 13-digit ID number"
                  maxLength="13"
                  required
                />
                <small style={{ color: '#666', fontSize: '0.875rem' }}>
                  Exactly 13 digits
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">Account Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={registerData.accountNumber}
                  onChange={(e) => setRegisterData({ ...registerData, accountNumber: e.target.value })}
                  placeholder="Enter your account number"
                  required
                />
                <small style={{ color: '#666', fontSize: '0.875rem' }}>
                  8-20 alphanumeric characters
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  placeholder="Create a strong password"
                  required
                />
                <small style={{ color: '#666', fontSize: '0.875rem' }}>
                  At least 8 characters with uppercase, lowercase, number, and special character. Avoid common words, names, or personal information.
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={registerData.confirmPassword}
                  onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                  placeholder="Confirm your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ width: '100%', marginBottom: '1rem' }}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <p style={{ color: '#666', marginBottom: '1rem' }}>Already have an account?</p>
              <button
                onClick={() => setCurrentPage('customer-login')}
                className="btn btn-secondary"
              >
                Sign In Instead
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }


  // Customer dashboard
  if (currentPage === 'customer-dashboard') {
    return (
      <div className="banking-app">
        <div className="banking-header">
          <div className="header-content">
            <div className="bank-logo">International Bank</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ color: '#666' }}>Welcome, {user?.fullName}</span>
              <button
                onClick={handleLogout}
                className="btn btn-danger"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="main-content">
          <div className="welcome-card fade-in-up">
            <h3 className="welcome-title">Welcome back, {user?.fullName}!</h3>
            <p className="welcome-subtitle">
              Manage your international payments and track your transactions
            </p>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card fade-in-up">
              <span className="card-icon">💳</span>
              <h3 className="card-title">Create Payment</h3>
              <p className="card-description">
                Make a new international payment to any country with secure SWIFT processing
              </p>
              <button
                onClick={() => setCurrentPage('payment-form')}
                className="btn btn-primary"
              >
                New Payment
              </button>
            </div>

            <div className="dashboard-card fade-in-up">
              <span className="card-icon">📊</span>
              <h3 className="card-title">Payment History</h3>
              <p className="card-description">
                View and track all your international payment transactions
              </p>
              <button
                onClick={() => setCurrentPage('payment-history')}
                className="btn btn-secondary"
              >
                View History
              </button>
            </div>

            <div className="dashboard-card fade-in-up">
              <span className="card-icon">🔒</span>
              <h3 className="card-title">Account Security</h3>
              <p className="card-description">
                Your account is protected with bank-grade security and encryption
              </p>
              <div style={{ color: '#4CAF50', fontWeight: '600', fontSize: '0.9rem' }}>
                ✓ Secure & Protected
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Employee dashboard
  if (currentPage === 'employee-dashboard') {
    return <EmployeeDashboard employee={employee} onLogout={handleEmployeeLogout} />;
  }

  // Employee login
  if (currentPage === 'employee-login') {
    return <EmployeeLogin onLogin={handleEmployeeLogin} onBack={() => setCurrentPage('home')} />;
  }

  // Payment form
  if (currentPage === 'payment-form') {
    const handlePaymentSubmit = (e) => {
      e.preventDefault();
      handleCreatePayment(paymentData);
    };

    return (
      <div className="banking-app">
        <div className="banking-header">
          <div className="header-content">
            <div className="bank-logo">International Bank</div>
            <button
              onClick={() => setCurrentPage('customer-dashboard')}
              className="btn btn-outline"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>

        <div className="main-content">
          <div className="banking-card payment-form fade-in-up">
            <h2 className="form-title">Create International Payment</h2>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: '2rem' }}>
              Send money securely to any country worldwide
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handlePaymentSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    className="form-input"
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                    placeholder="1000.00"
                    step="0.01"
                    min="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <select
                    className="form-input"
                    value={paymentData.currency}
                    onChange={(e) => setPaymentData({ ...paymentData, currency: e.target.value })}
                  >
                    <option value="USD">🇺🇸 USD - US Dollar</option>
                    <option value="EUR">🇪🇺 EUR - Euro</option>
                    <option value="GBP">🇬🇧 GBP - British Pound</option>
                    <option value="ZAR">🇿🇦 ZAR - South African Rand</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Recipient Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={paymentData.recipientName}
                  onChange={(e) => setPaymentData({ ...paymentData, recipientName: e.target.value })}
                  placeholder="Enter recipient's full name"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Recipient Account Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={paymentData.recipientAccount}
                  onChange={(e) => setPaymentData({ ...paymentData, recipientAccount: e.target.value })}
                  placeholder="Enter recipient's account number"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">SWIFT Code</label>
                <input
                  type="text"
                  className="form-input"
                  value={paymentData.swiftCode}
                  onChange={(e) => setPaymentData({ ...paymentData, swiftCode: e.target.value.toUpperCase() })}
                  placeholder="DEUTDEFF"
                  maxLength="11"
                  required
                />
                <div className="swift-code-help">
                  <div className="help-title">SWIFT Code Requirements:</div>
                  <div className="help-content">
                    <div className="help-item">
                      <strong>Format:</strong> 8-11 characters (e.g., DEUTDEFF, CHASUS33XXX)
                    </div>
                    <div className="help-item">
                      <strong>Structure:</strong> 4 letters (bank) + 2 letters (country) + 2 alphanumeric (location) + optional 3 alphanumeric (branch)
                    </div>
                    <div className="help-item">
                      <strong>Examples:</strong> DEUTDEFF (Deutsche Bank), CHASUS33 (Chase Bank), HSBCGB2L (HSBC UK)
                    </div>
                    <div className="help-item">
                      <strong>Note:</strong> All letters must be uppercase, no spaces or special characters
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {loading ? 'Processing...' : 'Create Payment'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage('customer-dashboard')}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Payment history
  if (currentPage === 'payment-history') {
    return (
      <div className="banking-app">
        <div className="banking-header">
          <div className="header-content">
            <div className="bank-logo">International Bank</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                onClick={() => fetchPaymentHistory()}
                className="btn btn-outline"
              >
                🔄 Refresh
              </button>
              <button
                onClick={() => setCurrentPage('customer-dashboard')}
                className="btn btn-outline"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>

        <div className="main-content">
          <div className="banking-card fade-in-up">
            <div className="dashboard-header">
              <h2 className="dashboard-title">Payment History</h2>
              <div style={{ color: '#666', fontSize: '0.9rem' }}>
                {paymentHistory.length} transaction{paymentHistory.length !== 1 ? 's' : ''}
              </div>
            </div>

            {paymentHistory.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)', borderRadius: '15px', margin: '2rem 0' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💳</div>
                <h3 style={{ color: '#2c3e50', marginBottom: '1rem', fontSize: '1.5rem' }}>No Payment Transactions Yet</h3>
                <p style={{ color: '#666', marginBottom: '2rem', fontSize: '1.1rem' }}>
                  You haven't made any international payments yet. Start by creating your first payment.
                </p>
                <button
                  onClick={() => setCurrentPage('payment-form')}
                  className="btn btn-primary"
                >
                  Create Your First Payment
                </button>
              </div>
            ) : (
              <div className="payment-history">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Recipient</th>
                      <th>Amount</th>
                      <th>Currency</th>
                      <th>SWIFT Code</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentHistory.map((transaction) => (
                      <tr key={transaction.id || transaction._id}>
                        <td>
                          <div style={{ fontWeight: '600' }}>
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#666' }}>
                            {new Date(transaction.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: '600' }}>
                            {transaction.recipientName}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#666' }}>
                            {transaction.recipientAccount}
                          </div>
                        </td>
                        <td style={{ fontWeight: '700', fontSize: '1.1rem' }}>
                          {parseFloat(transaction.amount).toLocaleString()}
                        </td>
                        <td>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '20px',
                            background: '#e3f2fd',
                            color: '#1976d2',
                            fontWeight: '600',
                            fontSize: '0.875rem'
                          }}>
                            {transaction.currency}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>
                          {transaction.swiftCode}
                        </td>
                        <td>
                          <span className={`status-badge status-${transaction.status}`}>
                            {transaction.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Transactions (Employee view)
  if (currentPage === 'transactions') {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
        <h2>Transaction Management</h2>

        <div style={{ margin: '20px 0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
            <thead>
              <tr style={{ backgroundColor: '#f5f5f5' }}>
                <th style={{ padding: '12px', border: '1px solid #ddd' }}>ID</th>
                <th style={{ padding: '12px', border: '1px solid #ddd' }}>Customer</th>
                <th style={{ padding: '12px', border: '1px solid #ddd' }}>Amount</th>
                <th style={{ padding: '12px', border: '1px solid #ddd' }}>Status</th>
                <th style={{ padding: '12px', border: '1px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>#001</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>John Doe</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>R5,000.00</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>Pending</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                  <button style={{ padding: '5px 10px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', margin: '2px' }}>
                    Verify
                  </button>
                </td>
              </tr>
              <tr>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>#002</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>Jane Smith</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>R2,500.00</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>Verified</td>
                <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                  <button style={{ padding: '5px 10px', backgroundColor: '#ff9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', margin: '2px' }}>
                    Submit to SWIFT
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <button
          onClick={() => setCurrentPage('employee-dashboard')}
          style={{ padding: '10px 20px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  // Statistics
  if (currentPage === 'statistics') {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
        <h2>Payment Statistics</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', margin: '20px 0' }}>
          <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center' }}>
            <h3>Total Transactions</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1976d2' }}>156</p>
          </div>
          <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center' }}>
            <h3>Pending</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff9800' }}>12</p>
          </div>
          <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center' }}>
            <h3>Completed</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#4caf50' }}>144</p>
          </div>
          <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center' }}>
            <h3>Total Amount</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#9c27b0' }}>R2.5M</p>
          </div>
        </div>

        <button
          onClick={() => setCurrentPage('employee-dashboard')}
          style={{ padding: '10px 20px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return <div>Page not found</div>;
}

export default App;