import React from 'react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './ui/LoadingSpinner';
import Button from './ui/Button';

export const ProtectedRoute = ({ children, allowedRoles = [], onRedirectToLogin }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <LoadingSpinner size={32} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '10px' }}>Authentication Required</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Please log in to access this page.</p>
        <Button variant="primary" onClick={onRedirectToLogin}>Go to Login</Button>
      </div>
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--danger)' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '10px' }}>Access Forbidden</h2>
        <p style={{ color: 'var(--text-muted)' }}>You do not have permission to view this section (Requires role: {allowedRoles.join(', ')}).</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
