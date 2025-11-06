import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// for UI design ‌OpenAI. (2025) ChatGPT (GPT-5) [AI model]. Available at: https://chat.openai.com/ (Accessed: 10 October 2025).

/*  
Form design
  Code With Yousaf. (2023, June 5). Registration Form using MERN Stack | Sign Up Form with MongoDB, Express JS, React JS and Node JS [Video]. YouTube. https://www.youtube.com/watch?v=JDLheeh6qX4 

Patel, S. (2024, November 23). Creating Dynamic Forms in React for the MERN Stack. Medium. https://medium.com/@santosh.patel_88107/creating-dynamic-forms-in-react-for-the-mern-stack-5a324d30672f

Thapa Technical. (2023, December 11). #32: working Contact Form in MERN Stack | Store User Message to MongoDB Database [Video]. YouTube. https://www.youtube.com/watch?v=C7GU6yK8kdU
  */
const CustomerDashboard = () => {
  const { user, loading, error } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Customer Dashboard</h1>
      
      <div style={{ background: '#e3f2fd', padding: '15px', margin: '10px 0', border: '1px solid #2196f3' }}>
        <h3>Debug Info:</h3>
        <p><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
        <p><strong>Error:</strong> {error || 'None'}</p>
        <p><strong>User:</strong> {user ? (user.fullName || user.username || 'Logged in') : 'Not logged in'}</p>
        <p><strong>User Type:</strong> {user ? user.type : 'None'}</p>
      </div>
      
      {error && (
        <div style={{ background: '#ffebee', padding: '10px', margin: '10px 0', border: '1px solid #f44336', color: '#d32f2f' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <div style={{ margin: '20px 0' }}>
        <h2>Welcome, {user ? (user.fullName || user.username || 'Customer') : 'Guest'}!</h2>
        <p>You are successfully logged in to the International Payment System.</p>
      </div>

      <div style={{ margin: '20px 0' }}>
        <button 
          onClick={() => navigate('/customer/payment')}
          style={{ padding: '10px 20px', margin: '5px', fontSize: '16px', backgroundColor: '#1976d2', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          Create Payment
        </button>
        
        <button 
          onClick={() => navigate('/customer/history')}
          style={{ padding: '10px 20px', margin: '5px', fontSize: '16px', backgroundColor: 'white', color: '#1976d2', border: '1px solid #1976d2', borderRadius: '4px' }}
        >
          View Payment History
        </button>
      </div>


      <div style={{ margin: '20px 0' }}>
        <h3>Quick Stats</h3>
        <ul>
          <li>Total Payments: 0</li>
          <li>Pending Payments: 0</li>
          <li>Completed Payments: 0</li>
          <li>Total Amount: R0.00</li>
        </ul>
      </div>
    </div>
  );
};

export default CustomerDashboard;
