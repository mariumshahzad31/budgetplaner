import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import '../styles/Layout.css';

const Layout = ({ children, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    if (onLogout) {
      onLogout();
    }
    navigate('/login');
  };

  const handleTransactionsClick = (e) => {
    e.preventDefault();
    const transactionsSection = document.getElementById('transactions-section');
    if (transactionsSection) {
      transactionsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/dashboard" className="navbar-brand">
            <span className="brand-text">Wedding Planner</span>
          </Link>
          <div className="navbar-menu">
            <Link
              to="/dashboard"
              className={`navbar-item ${isActive('/dashboard') ? 'active' : ''}`}
            >
              Dashboard
            </Link>
            <a
              href="#transactions-section"
              onClick={handleTransactionsClick}
              className="navbar-item"
            >
              Transactions
            </a>
            <Link
              to="/planner"
              className={`navbar-item ${isActive('/planner') ? 'active' : ''}`}
            >
              Wedding Planner
            </Link>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;
