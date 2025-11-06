import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';

//‌W3Schools (2019). Node.js Tutorial. [online] W3schools.com. Available at: https://www.w3schools.com/nodejs/.
const DebugInfo = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  return (
    <Paper sx={{ p: 2, mb: 2, bgcolor: 'info.light' }}>
      <Typography variant="h6" gutterBottom>
        Debug Information
      </Typography>
      <Typography variant="body2">
        <strong>Current Path:</strong> {location.pathname}
      </Typography>
      <Typography variant="body2">
        <strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'Not logged in'}
      </Typography>
      <Typography variant="body2">
        <strong>Loading:</strong> {loading ? 'Yes' : 'No'}
      </Typography>
    </Paper>
  );
};

export default DebugInfo;
