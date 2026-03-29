// src/components/ProtectedRoute.jsx
import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import api from '../api/axiosConfig';

const ProtectedRoute = ({ children }) => {
  // null means "we are checking", true means "logged in", false means "logged out"
  const [isAuthenticated, setIsAuthenticated] = useState(null); 
  const location = useLocation();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Ping the backend. The browser automatically sends the HTTP-Only cookie.
        await api.get('/auth/me'); 
        setIsAuthenticated(true); // Backend responded with 200 OK!
      } catch (error) {
        setIsAuthenticated(false); // Backend responded with 401 Unauthorized
      }
    };

    checkAuth();
  }, []);

  if (isAuthenticated === null) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Verifying secure connection...</div>;
  }

  if (isAuthenticated === false) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If we get here, they are authenticated. Render the dashboard!
  // (Optional: You can clone the children and pass the user data as a prop here if you need it)
  return children; 
};

export default ProtectedRoute;