// src/api/axiosConfig.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api', // Your Express server URL
  withCredentials: true // CRITICAL: This tells the browser to send the HTTP-Only cookie
});

export default api;