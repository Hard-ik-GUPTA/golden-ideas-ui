import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AdminPage.css';

const AdminPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <h1>Quiz Administration</h1>
          <small>{user?.name || 'Admin'}</small>
        </div>
        <div className="admin-actions">
          <button
            className="admin-button secondary"
            type="button"
            onClick={() => navigate('/')}
          >
            View app
          </button>
          <button
            className="admin-button secondary"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <section className="admin-home">
        <h1>Manage questions</h1>
        <div className="admin-home-grid">
          <article className="admin-home-card">
            <h2>Quiz questions</h2>
            <p>Manage questions shown on the timed quiz page.</p>
            <Link className="admin-button" to="/admin/quiz">
              Manage quiz
            </Link>
          </article>
          <article className="admin-home-card">
            <h2>Assignment questions</h2>
            <p>Manage questions shown on the assignment page.</p>
            <Link className="admin-button" to="/admin/assignment">
              Manage assignment
            </Link>
          </article>
        </div>
      </section>
    </main>
  );
};

export default AdminPage;
