import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress
} from '@mui/material';
import { AccountBalance, Person } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

// for UI design ‌OpenAI. (2025) ChatGPT (GPT-5) [AI model]. Available at: https://chat.openai.com/ (Accessed: 10 October 2025).

/*  
Form design
  Code With Yousaf. (2023, June 5). Registration Form using MERN Stack | Sign Up Form with MongoDB, Express JS, React JS and Node JS [Video]. YouTube. https://www.youtube.com/watch?v=JDLheeh6qX4 

Patel, S. (2024, November 23). Creating Dynamic Forms in React for the MERN Stack. Medium. https://medium.com/@santosh.patel_88107/creating-dynamic-forms-in-react-for-the-mern-stack-5a324d30672f

Thapa Technical. (2023, December 11). #32: working Contact Form in MERN Stack | Store User Message to MongoDB Database [Video]. YouTube. https://www.youtube.com/watch?v=C7GU6yK8kdU
  */
const CustomerLogin = () => {
  const [formData, setFormData] = useState({
    username: '',
    accountNumber: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { login, error, setError } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await login(formData, 'customer');
    
    if (result.success) {
      navigate('/customer/dashboard');
    }
    
    setLoading(false);
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
            <AccountBalance sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
            <Typography component="h1" variant="h4" color="primary">
              Customer Login
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
            Access your international payment account
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="username"
              label="Username"
              name="username"
              autoComplete="username"
              autoFocus
              value={formData.username}
              onChange={handleChange}
              disabled={loading}
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              id="accountNumber"
              label="Account Number"
              name="accountNumber"
              autoComplete="account-number"
              value={formData.accountNumber}
              onChange={handleChange}
              disabled={loading}
              helperText="8-20 alphanumeric characters"
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Person />}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
            
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body2">
                Don't have an account?{' '}
                <Link to="/customer/register" style={{ textDecoration: 'none' }}>
                  Register here
                </Link>
              </Typography>
            </Box>
            
            <Box sx={{ textAlign: 'center', mt: 1 }}>
              <Typography variant="body2">
                Employee?{' '}
                <Link to="/employee/login" style={{ textDecoration: 'none' }}>
                  Employee Login
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default CustomerLogin;
