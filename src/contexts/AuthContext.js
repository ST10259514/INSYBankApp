//src\contexts\AuthContext.js
//‌Youtu.be. (2025). Available at: https://youtu.be/2-6K-TMA-nw?si=H6D2aSGrqmYoWtSY CodeRadiance [Accessed 10 Oct. 2025].
//React.dev. (2022). Creating a React App – React. [online] Available at: https://react.dev/learn/creating-a-react-app.
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

/*
JSON Web Token (JWT) - GeeksforGeeks. (n.d.). GeeksforGeeks. https://www.geeksforgeeks.org/web-tech/json-web-token-jwt/
 
Krantz, T., & Jonker, A. (n.d.). What Is a Brute Force Attack? | IBM. IBM. https://www.ibm.com/think/topics/brute-force-attack
 
Loeser, H. (n.d.). What are JSON Web Tokens (JWT)? | IBM. IBM. https://www.ibm.com/think/topics/json-web-tokens
 
How To Use MERN Stack: A Complete Guide. (n.d.). MongoDB. https://www.mongodb.com/resources/languages/mern-stack-tutorial
*/

// Configure axios defaults
axios.defaults.baseURL = 'https://localhost:5000/api';
axios.defaults.withCredentials = true;

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is authenticated on app load
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await axios.get('/auth/me');
      setUser(response.data.user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials, userType) => {
    try {
      setError(null);
      const endpoint = userType === 'employee' ? '/auth/employee/login' : '/auth/login';
      const response = await axios.post(endpoint, credentials);

      const { token, user: userData } = response.data;

      // Add user type based on endpoint
      const userWithType = {
        ...userData,
        type: userType
      };

      // Store token in localStorage
      //Back up incase Mongo is not online
      localStorage.setItem('token', token);

      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(userWithType);
      return { success: true, user: userWithType };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData) => {
    try {
      setError(null);
      const response = await axios.post('/auth/register', userData);

      return { success: true, message: response.data.message };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Registration failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    try {
      await axios.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
      setError(null);
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    setError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
