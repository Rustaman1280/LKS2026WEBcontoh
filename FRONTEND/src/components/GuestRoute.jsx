import React from 'react';
import { Navigate } from 'react-router-dom';

const GuestRoute = ({ children }) => {
  const token = localStorage.getItem('pintar_token');
  
  if (token) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

export default GuestRoute;
