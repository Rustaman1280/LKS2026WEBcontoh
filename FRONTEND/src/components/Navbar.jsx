import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logoutApi } from '../api/authApi';

const Navbar = ({ isLoggedIn, user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (err) {
      console.error('Logout API failed, proceeding to clear session local storage:', err);
    } finally {
      onLogout();
      navigate('/login');
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        💰 PintarMenabung
      </Link>
      {isLoggedIn && (
        <div className="navbar-menu">
          <div className="user-info">
            Welcome, <span className="user-name">{user?.name || 'User'}</span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
