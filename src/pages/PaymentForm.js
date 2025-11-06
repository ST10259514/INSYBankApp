import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  Payment,
  AccountBalance,
  Security,
  Send
} from '@mui/icons-material';
import axios from 'axios';

/*  
Form design
  Code With Yousaf. (2023, June 5). Registration Form using MERN Stack | Sign Up Form with MongoDB, Express JS, React JS and Node JS [Video]. YouTube. https://www.youtube.com/watch?v=JDLheeh6qX4 

Patel, S. (2024, November 23). Creating Dynamic Forms in React for the MERN Stack. Medium. https://medium.com/@santosh.patel_88107/creating-dynamic-forms-in-react-for-the-mern-stack-5a324d30672f

Thapa Technical. (2023, December 11). #32: working Contact Form in MERN Stack | Store User Message to MongoDB Database [Video]. YouTube. https://www.youtube.com/watch?v=C7GU6yK8kdU
  */
const PaymentForm = () => {
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'ZAR',
    provider: 'SWIFT',
    payeeAccount: '',
    payeeName: '',
    swiftCode: ''
  });
  const [currencies, setCurrencies] = useState(['ZAR']);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [currenciesResponse, providersResponse] = await Promise.all([
        axios.get('/payments/currencies/supported'),
        axios.get('/payments/providers')
      ]);

      setCurrencies(currenciesResponse.data.currencies || ['ZAR']);
      setProviders(providersResponse.data.providers || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError(null);
    if (success) setSuccess(false);
  };

  const validateForm = () => {
    const errors = {};

    // Amount validation
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      errors.amount = 'Amount must be greater than 0';
    } else if (parseFloat(formData.amount) > 100000) {
      errors.amount = 'Maximum amount is 100,000';
    }

    // Payee account validation
    if (!formData.payeeAccount || !/^[A-Za-z0-9]{8,34}$/.test(formData.payeeAccount)) {
      errors.payeeAccount = 'Payee account must be 8-34 alphanumeric characters';
    }

    // Payee name validation
    if (!formData.payeeName || !/^[a-zA-Z\s\-'\.]{2,100}$/.test(formData.payeeName)) {
      errors.payeeName = 'Payee name must be 2-100 characters, letters, spaces, hyphens, apostrophes, and periods only';
    }

    // SWIFT code validation
    if (!formData.swiftCode || !/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(formData.swiftCode)) {
      errors.swiftCode = 'SWIFT code must be 8 or 11 alphanumeric characters';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setError('Please fix the validation errors');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/payments', formData);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/customer/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Payment creation error:', error);
      setError(error.response?.data?.error || 'Failed to create payment');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount, currency) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: currency || 'ZAR'
    }).format(amount);
  };
// for UI design ‌OpenAI. (2025) ChatGPT (GPT-5) [AI model]. Available at: https://chat.openai.com/ (Accessed: 10 October 2025).
  return (
    <Container maxWidth="md">
      <Typography variant="h4" gutterBottom>
        Create International Payment
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Payment created successfully! Redirecting to dashboard...
        </Alert>
      )}

      <Paper elevation={3} sx={{ p: 4 }}>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Amount and Currency */}
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="amount"
                label="Amount"
                name="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                disabled={loading}
                helperText="Minimum: 1.00, Maximum: 100,000.00"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Currency</InputLabel>
                <Select
                  value={formData.currency}
                  label="Currency"
                  name="currency"
                  onChange={handleChange}
                  disabled={loading}
                >
                  {currencies.map((currency) => (
                    <MenuItem key={currency} value={currency}>
                      {currency}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Provider */}
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Payment Provider</InputLabel>
                <Select
                  value={formData.provider}
                  label="Payment Provider"
                  name="provider"
                  onChange={handleChange}
                  disabled={loading}
                >
                  {providers.map((provider) => (
                    <MenuItem key={provider.code} value={provider.code}>
                      {provider.name} - {provider.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Divider sx={{ width: '100%', my: 2 }} />

            {/* Payee Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                <AccountBalance sx={{ mr: 1, verticalAlign: 'middle' }} />
                Payee Information
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="payeeAccount"
                label="Payee Account Number"
                name="payeeAccount"
                value={formData.payeeAccount}
                onChange={handleChange}
                disabled={loading}
                helperText="8-34 alphanumeric characters"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="payeeName"
                label="Payee Name"
                name="payeeName"
                value={formData.payeeName}
                onChange={handleChange}
                disabled={loading}
                helperText="2-100 characters, letters, spaces, hyphens, apostrophes, and periods only"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="swiftCode"
                label="SWIFT Code"
                name="swiftCode"
                value={formData.swiftCode}
                onChange={handleChange}
                disabled={loading}
                helperText="8 or 11 alphanumeric characters (e.g., ABZAJJ or ABZAJJXXX)"
                placeholder="ABZAJJ"
              />
            </Grid>

            {/* Security Notice */}
            <Grid item xs={12}>
              <Card sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Security sx={{ mr: 1 }} />
                    <Typography variant="subtitle2">
                      Security Notice
                    </Typography>
                  </Box>
                  <Typography variant="body2">
                    All payments are processed securely through encrypted channels. 
                    Please verify all payee information before submitting. 
                    Transactions are subject to verification by bank staff.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" color="primary">
                  Total: {formData.amount ? formatCurrency(formData.amount, formData.currency) : '0.00'}
                </Typography>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <Send />}
                  sx={{ minWidth: 200 }}
                >
                  {loading ? 'Processing...' : 'Pay Now'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Container>
  );
};

export default PaymentForm;
