import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode'; // You need to install: npm install jwt-decode (Ensure version 4+)

const api = axios.create({
  baseURL: 'https://foodgram-express-production.up.railway.app/user',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// ========================================
// REQUEST INTERCEPTOR
// Automatically adds token and user_id to all requests
// ========================================
api.interceptors.request.use(
  async (config) => {
    try {
      // Get token from AsyncStorage
      const token = await AsyncStorage.getItem('token');

      if (token) {
        // Add Authorization header
        config.headers.Authorization = `Bearer ${token}`;

        // Decode JWT to extract user_id
        try {
          const decoded = jwtDecode(token);

          // Add user_id to headers (this is what your backend needs!)
          if (decoded.user_id) {
            config.headers.user_id = decoded.user_id.toString();
          }
        } catch (decodeError) {
          console.error('❌ Token decode error:', decodeError.message);
          // Invalid token - remove it
          await AsyncStorage.removeItem('token');
        }
      }
    } catch (error) {
      console.error('❌ Request interceptor error:', error);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ========================================
// RESPONSE INTERCEPTOR
// Handles errors globally
// ========================================
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response) {
      const { status } = error.response;

      // Handle unauthorized errors
      if (status === 401) {
        console.log('🔓 Unauthorized - Clearing token');
        await AsyncStorage.removeItem('token');
      }

      console.error('❌ API Error:', {
        url: error.config?.url,
        status,
        message: error.response?.data?.err || error.message
      });
    } else if (error.request) {
      console.error('❌ Network Error - No response from server');
    } else {
      console.error('❌ Request Error:', error.message);
    }

    return Promise.reject(error);
  }
);

// ========================================
// HELPER FUNCTION
// ========================================
export const setAuthToken = async (token) => {
  if (token) {
    // Store token in AsyncStorage
    await AsyncStorage.setItem('token', token);

    // Set default Authorization header
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    // Decode token and set user_id
    try {
      const decoded = jwtDecode(token);
      if (decoded.user_id) {
        api.defaults.headers.common['user_id'] = decoded.user_id.toString();
        console.log('✅ Auth token set for user:', decoded.user_id);
      }
    } catch (error) {
      console.error('❌ Error decoding token:', error);
    }
  } else {
    // Clear token
    await AsyncStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    delete api.defaults.headers.common['user_id'];
    console.log('🔓 Auth token cleared');
  }
};

export default api;