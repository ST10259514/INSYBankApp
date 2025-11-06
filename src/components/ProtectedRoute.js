import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CircularProgress, Box } from '@mui/material';

//‌W3Schools (2019). Node.js Tutorial. [online] W3schools.com. Available at: https://www.w3schools.com/nodejs/.
//How to use Node.js
//Ivy, D. (2022). Creating Protected Routes With React Router V6 - Dennis Ivy - Medium. [online] Medium. Available at: https://medium.com/@dennisivy/creating-protected-routes-with-react-router-v6-2c4bbaf7bc1c.

/*
Backend Routes

Austin Davis. (2024, July 17). MERN Tutorial: Ep 4 - Backend Routes [Video]. YouTube. https://www.youtube.com/watch?v=OZ_YRWQxKCE

GeeksforGeeks. (2024, June 29). Express Routing in MERN Stack - GeeksforGeeks. https://www.geeksforgeeks.org/mern/express-routing-in-mern-stack/

have_you_met_neel. (2024, June 28). Setting Up Protected Routes in a MERN Stack Application. Medium. https://medium.com/@neelriteshyadav/setting-up-protected-routes-in-a-mern-stack-application-a51c37a53762
*/

const ProtectedRoute = ({ children, userType }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    // Redirect to appropriate login page
    const loginPath = userType === 'employee' ? '/employee/login' : '/customer/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  // Check if user type matches the required type
  if (userType && user.type !== userType) {
    // Redirect to appropriate dashboard
    const dashboardPath = user.type === 'employee' ? '/employee/dashboard' : '/customer/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
