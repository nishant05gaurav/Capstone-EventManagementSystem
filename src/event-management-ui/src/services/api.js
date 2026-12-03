import axios from 'axios';

// Change this port if your .NET API runs on a different port (check launchSettings.json)
const API_BASE_URL = 'https://api-eventmgmt-nishant-eqc5fsd4h3fqamhs.centralindia-01.azurewebsites.net/api'; 

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically attach JWT token to requests if logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;