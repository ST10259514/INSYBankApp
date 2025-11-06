import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Box,
  Button,
  CircularProgress,
  Alert,
  Pagination,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  History,
  Payment,
  Cancel,
  CheckCircle,
  Pending
} from '@mui/icons-material';
import axios from 'axios';
/*  
Form design
  Code With Yousaf. (2023, June 5). Registration Form using MERN Stack | Sign Up Form with MongoDB, Express JS, React JS and Node JS [Video]. YouTube. https://www.youtube.com/watch?v=JDLheeh6qX4 

Patel, S. (2024, November 23). Creating Dynamic Forms in React for the MERN Stack. Medium. https://medium.com/@santosh.patel_88107/creating-dynamic-forms-in-react-for-the-mern-stack-5a324d30672f

Thapa Technical. (2023, December 11). #32: working Contact Form in MERN Stack | Store User Message to MongoDB Database [Video]. YouTube. https://www.youtube.com/watch?v=C7GU6yK8kdU
  */
const PaymentHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchTransactions(1);
  }, []);

  const fetchTransactions = async (page) => {
    try {
      setLoading(true);
      const response = await axios.get(`/payments/history?page=${page}&limit=${pagination.limit}`);
      
      setTransactions(response.data.transactions || []);
      setPagination(response.data.pagination || pagination);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setError('Failed to load payment history');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (event, value) => {
    fetchTransactions(value);
  };

  const handleCancelTransaction = async (transactionId) => {
    if (!window.confirm('Are you sure you want to cancel this transaction?')) {
      return;
    }

    try {
      await axios.delete(`/payments/${transactionId}`);
      // Refresh the transactions list
      fetchTransactions(pagination.page);
    } catch (error) {
      console.error('Error cancelling transaction:', error);
      setError('Failed to cancel transaction');
    }
  };
// for UI design ‌OpenAI. (2025) ChatGPT (GPT-5) [AI model]. Available at: https://chat.openai.com/ (Accessed: 10 October 2025).
  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Pending color="warning" />;
      case 'verified': return <CheckCircle color="info" />;
      case 'completed': return <CheckCircle color="success" />;
      case 'cancelled': return <Cancel color="error" />;
      default: return <Pending color="default" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'verified': return 'info';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const formatCurrency = (amount, currency) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: currency || 'ZAR'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        Payment History
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Transactions
                  </Typography>
                  <Typography variant="h4">
                    {pagination.total}
                  </Typography>
                </Box>
                <History color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Pending
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    {transactions.filter(t => t.status === 'pending').length}
                  </Typography>
                </Box>
                <Pending color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Completed
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {transactions.filter(t => t.status === 'completed').length}
                  </Typography>
                </Box>
                <CheckCircle color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Amount
                  </Typography>
                  <Typography variant="h4" color="primary.main">
                    {formatCurrency(
                      transactions
                        .filter(t => t.status === 'completed')
                        .reduce((sum, t) => sum + parseFloat(t.amount), 0)
                    )}
                  </Typography>
                </Box>
                <Payment color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Transactions Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Transaction ID</TableCell>
                <TableCell>Payee</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Provider</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography color="textSecondary" sx={{ py: 4 }}>
                      No transactions found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        #{transaction.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2">
                          {transaction.payee_name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {transaction.swift_code}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="h6">
                        {formatCurrency(transaction.amount, transaction.currency)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {transaction.provider}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(transaction.status)}
                        label={transaction.status}
                        color={getStatusColor(transaction.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(transaction.created_at)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {transaction.status === 'pending' && (
                        <Button
                          size="small"
                          color="error"
                          onClick={() => handleCancelTransaction(transaction.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <Box display="flex" justifyContent="center" p={2}>
            <Pagination
              count={pagination.pages}
              page={pagination.page}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default PaymentHistory;
