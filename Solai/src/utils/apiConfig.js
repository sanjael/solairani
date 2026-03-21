const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

if (process.env.NODE_ENV === 'production' && !process.env.REACT_APP_API_URL) {
  console.warn('REACT_APP_API_URL is not set. API calls will fail in production.');
}

export default API_BASE_URL;
