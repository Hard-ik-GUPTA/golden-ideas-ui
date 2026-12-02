import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AdminRoute from './components/auth/AdminRoute';
import Header from './Header/Header';
import Home from './Home';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminPage from './pages/AdminPage';
import Quiz from './QuizComponent/Quiz';
import AssignmentPage from './pages/AssignmentPage';
import QuizAdminPage from './pages/QuizAdminPage';
import AssignmentAdminPage from './pages/AssignmentAdminPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/"
            element={
              <>
                <Home />
              </>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route
            path="/quiz"
            element={
              <>
                <Quiz />
              </>
            }
          />
          <Route path="/assignment" element={<AssignmentPage />} />
          <Route
            path="/admin/quiz"
            element={
              <AdminRoute>
                <QuizAdminPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/assignment"
            element={
              <AdminRoute>
                <AssignmentAdminPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
