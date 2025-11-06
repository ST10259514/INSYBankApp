// src/pages/EmployeeDashboard.js
import React, { useState, useEffect } from 'react';

//tdykstra (2024). Enforce HTTPS in ASP.NET Core. [online] Microsoft.com. Available at: https://learn.microsoft.com/en-us/aspnet/core/security/enforcing-ssl?view=aspnetcore-9.0&tabs=visual-studio%2Clinux-sles.
// for UI design ‌OpenAI. (2025) ChatGPT (GPT-5) [AI model]. Available at: https://chat.openai.com/ (Accessed: 10 October 2025).

const EmployeeDashboard = ({ employee, onLogout }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedTransactions, setSelectedTransactions] = useState([]);

  useEffect(() => {
    fetchAllTransactions();
  }, []);

  // Fetch all transactions, not just pending
  const fetchAllTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://localhost:5000/api/employees/transactions/all');
      const data = await response.json();

      if (response.ok) {
        setTransactions(data.transactions || []);
      } else {
        setError(data.error || 'Failed to fetch transactions');
      }
    } catch (error) {
      setError('Network error. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTransaction = async (transactionId) => {
    try {
      const response = await fetch(`https://localhost:5000/api/employees/transactions/${transactionId}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: employee.employeeId }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Transaction verified successfully!');
        fetchAllTransactions(); // Refresh list
      } else {
        alert(data.error || 'Failed to verify transaction');
      }
    } catch (error) {
      alert('Network error. Make sure the backend is running.');
    }
  };

  // Only allow selecting verified transactions
  const handleSelectTransaction = (transactionId) => {
    const transaction = transactions.find((t) => t._id === transactionId);
    if (transaction.status !== 'verified') {
      alert('You must verify a transaction before submitting to SWIFT.');
      return;
    }

    setSelectedTransactions((prev) =>
      prev.includes(transactionId)
        ? prev.filter((id) => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  const handleSubmitToSwift = async () => {
    if (selectedTransactions.length === 0) {
      alert('Please select at least one verified transaction');
      return;
    }

    try {
      const response = await fetch('https://localhost:5000/api/employees/transactions/submit-to-swift', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: employee.employeeId, transactionIds: selectedTransactions }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`${data.submittedCount} transactions submitted to SWIFT successfully!`);
        setSelectedTransactions([]);
        fetchAllTransactions();
      } else {
        alert(data.error || 'Failed to submit transactions to SWIFT');
      }
    } catch (error) {
      alert('Network error. Make sure the backend is running.');
    }
  };

  /*  
   Form design
     Code With Yousaf. (2023, June 5). Registration Form using MERN Stack | Sign Up Form with MongoDB, Express JS, React JS and Node JS [Video]. YouTube. https://www.youtube.com/watch?v=JDLheeh6qX4 
   
   Patel, S. (2024, November 23). Creating Dynamic Forms in React for the MERN Stack. Medium. https://medium.com/@santosh.patel_88107/creating-dynamic-forms-in-react-for-the-mern-stack-5a324d30672f
   
   Thapa Technical. (2023, December 11). #32: working Contact Form in MERN Stack | Store User Message to MongoDB Database [Video]. YouTube. https://www.youtube.com/watch?v=C7GU6yK8kdU
     */

  return (
    <div className="banking-app">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="banking-header">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="dashboard-title">Employee Dashboard</h1>
              <p className="text-white text-lg">Welcome, {employee?.fullName || 'Employee'}</p>
              <p className="text-white/80 text-sm">Role: {employee?.role || 'Verifier'}</p>
            </div>
            <button onClick={onLogout} className="btn btn-danger">Logout</button>
          </div>
        </div>

        {/* Main Content */}
        <div className="banking-card">
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">📊</div>
            <h2 className="history-title">
              Pending & Verified Transactions ({transactions.length})
            </h2>
            <p className="text-gray-600">Review and process international payments</p>
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="spinner mx-auto mb-4"></div>
              <p className="text-gray-600">Loading transactions...</p>
            </div>
          )}

          {error && (
            <div className="text-red-600 text-center py-4 bg-red-50 p-4 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {!loading && !error && transactions.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">All Caught Up!</h3>
              <p className="text-gray-500">No transactions to review</p>
            </div>
          )}

          {!loading && !error && transactions.length > 0 && (
            <>
              <div className="mb-6 flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleSubmitToSwift}
                    disabled={selectedTransactions.length === 0}
                    className="btn btn-primary"
                  >
                    Submit {selectedTransactions.length} Selected to SWIFT
                  </button>
                  <span className="text-sm text-gray-600">
                    {selectedTransactions.length} of {transactions.length} selected
                  </span>
                </div>
              </div>

              <div className="history-table">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th>Select</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Recipient</th>
                      <th>SWIFT Code</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction) => (
                      <tr key={transaction._id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedTransactions.includes(transaction._id)}
                            onChange={() => handleSelectTransaction(transaction._id)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                        </td>
                        <td>
                          <div className="font-medium text-gray-900">
                            {transaction.customerId?.fullName || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {transaction.customerId?.accountNumber || 'N/A'}
                          </div>
                        </td>
                        <td>
                          <div className="font-semibold text-gray-900">
                            {transaction.currency} {transaction.amount?.toLocaleString() || 'N/A'}
                          </div>
                        </td>
                        <td>
                          <div className="font-medium text-gray-900">
                            {transaction.recipientName || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {transaction.recipientAccount || 'N/A'}
                          </div>
                        </td>
                        <td>
                          <div className="font-mono text-sm text-gray-900">
                            {transaction.swiftCode || 'N/A'}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${transaction.status === 'verified'
                              ? 'bg-green-200 text-green-800'
                              : transaction.status === 'sent_to_swift'
                                ? 'bg-blue-200 text-blue-800'
                                : 'bg-yellow-200 text-yellow-800'
                              }`}
                          >
                            {transaction.status}
                          </span>
                        </td>
                        <td>
                          {transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                        <td>
                          {transaction.status === 'pending' && (
                            <button
                              onClick={() => handleVerifyTransaction(transaction._id)}
                              className="btn btn-secondary text-sm"
                            >
                              Verify
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;