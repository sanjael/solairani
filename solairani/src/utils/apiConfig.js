// Central API configuration
// In development: uses localhost:5000
// In production (Netlify): uses REACT_APP_API_URL env variable set in Netlify dashboard
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default API_BASE_URL;
