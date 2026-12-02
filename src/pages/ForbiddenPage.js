import React from 'react';
import { Link } from 'react-router-dom';
import './AuthPage.css';

const ForbiddenPage = () => (
  <div className="auth-container">
    <div className="auth-card">
      <h2>Access denied</h2>
      <div className="error-message">
        You do not have administrator permissions for this page.
      </div>
      <Link className="auth-button" to="/" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
        Back to quiz
      </Link>
    </div>
  </div>
);

export default ForbiddenPage;
