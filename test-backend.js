// Simple test script to verify backend is working
const axios = require('axios');

const BASE_URL = 'https://localhost:5001/api';

async function testBackend() {
  console.log('🧪 Testing Backend API...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);
  } catch (error) {
    console.log('❌ Health check failed:', error.message);
    return;
  }

  try {
    // Test 2: Registration
    console.log('\n2. Testing customer registration...');
    const registrationData = {
      fullName: 'Test User',
      idNumber: '1234567890123',
      accountNumber: 'TEST123456',
      password: 'TestPass123!'
    };

    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, registrationData);
    console.log('✅ Registration successful:', registerResponse.data);
  } catch (error) {
    console.log('❌ Registration failed:', error.response?.data || error.message);
  }

  try {
    // Test 3: Login
    console.log('\n3. Testing customer login...');
    const loginData = {
      username: 'Test User',
      accountNumber: 'TEST123456',
      password: 'TestPass123!'
    };

    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, loginData);
    console.log('✅ Login successful:', loginResponse.data.message);
  } catch (error) {
    console.log('❌ Login failed:', error.response?.data || error.message);
  }

  try {
    // Test 4: Employee login
    console.log('\n4. Testing employee login...');
    const employeeLoginData = {
      employeeId: 'EMP001',
      password: 'Admin123!'
    };

    const employeeLoginResponse = await axios.post(`${BASE_URL}/auth/employee/login`, employeeLoginData);
    console.log('✅ Employee login successful:', employeeLoginResponse.data.message);
  } catch (error) {
    console.log('❌ Employee login failed:', error.response?.data || error.message);
  }

  console.log('\n🎉 Backend testing completed!');
}

// Run the test
testBackend().catch(console.error);
