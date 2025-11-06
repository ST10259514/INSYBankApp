//src\pages\EmployeeLogin.js
import React, { useState } from 'react';

/*  
Code With Yousaf. (2023, June 5). Registration Form using MERN Stack | Sign Up Form with MongoDB, Express JS, React JS and Node JS [Video]. YouTube. https://www.youtube.com/watch?v=JDLheeh6qX4 

Form design - Patel, S. (2024, November 23). Creating Dynamic Forms in React for the MERN Stack. Medium. https://medium.com/@santosh.patel_88107/creating-dynamic-forms-in-react-for-the-mern-stack-5a324d30672f

Thapa Technical. (2023, December 11). #32: working Contact Form in MERN Stack | Store User Message to MongoDB Database [Video]. YouTube. https://www.youtube.com/watch?v=C7GU6yK8kdU
  */


// for UI design ‌OpenAI. (2025) ChatGPT (GPT-5) [AI model]. Available at: https://chat.openai.com/ (Accessed: 10 October 2025).
const EmployeeLogin = ({ onLogin, onBack }) => {
  const [formData, setFormData] = useState({
    employeeId: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    //Thapa Technical. (2023, December 11). #32: working Contact Form in MERN Stack | Store User Message to MongoDB Database [Video]. YouTube. https://www.youtube.com/watch?v=C7GU6yK8kdU
    try {
      const response = await fetch('https://localhost:5000/api/employees/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data.employee);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="banking-app">
      <div className="employee-login-container">
        <div className="employee-login-card">
          <div className="employee-login-header">
            <div className="employee-login-icon">👨‍💼</div>
            <h2 className="employee-login-title">
              Employee Portal
            </h2>
            <p className="employee-login-subtitle">
              Sign in to your employee account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="form-group">
              <label htmlFor="employeeId" className="form-label">
                Employee ID
              </label>
              <input
                id="employeeId"
                name="employeeId"
                type="text"
                required
                className="form-input"
                placeholder="Enter your employee ID"
                value={formData.employeeId}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            {error && (
              <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="spinner mr-2"></div>
                    Signing in...
                  </div>
                ) : (
                  'Sign In'
                )}
              </button>

              <button
                type="button"
                onClick={onBack}
                className="btn btn-outline w-full"
              >
                ← Back to Customer Portal
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmployeeLogin;