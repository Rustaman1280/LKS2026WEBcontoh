import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

// Layout & Guards
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OverviewPage from './pages/OverviewPage';
import WalletDetailPage from './pages/WalletDetailPage';

function App() {
  const { isLoggedIn, user, login, logout } = useAuth();

  return (
    <Router>
      <div className="app-container">
        <Navbar isLoggedIn={isLoggedIn} user={user} onLogout={logout} />
        <Routes>
          {/* Guest / Public Routes */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage onLoginSuccess={login} />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage onRegisterSuccess={login} />
              </GuestRoute>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <OverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wallets/:walletId"
            element={
              <ProtectedRoute>
                <WalletDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Catch all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
