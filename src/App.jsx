import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Planner from './components/Planner';
import Login from './components/Login';

const App = () => {
  return (
    <Router basename="/">
      <Routes>
        <Route path="/login" element={<Login onLoginSuccess={() => { window.location.href = '/dashboard'; }} />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/planner"
          element={
            <ProtectedRoute>
              <Layout>
                <Planner />
              </Layout>
            </ProtectedRoute>
          }
        />

      </Routes>
    </Router>
  );
};

export default App;
