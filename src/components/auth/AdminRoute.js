import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ForbiddenPage from '../../pages/ForbiddenPage';

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading-container"><p>Loading...</p></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <ForbiddenPage />;

  return children;
};

export default AdminRoute;
