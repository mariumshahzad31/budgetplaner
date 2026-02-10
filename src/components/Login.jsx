import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import '../styles/Login.css';

const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSignUp, setIsSignUp] = useState(false);

  // Convert username to a virtual email format for Supabase Auth
  const getVirtualEmail = (name) => `${name.trim().toLowerCase()}@wedding.local`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const email = getVirtualEmail(username);

    try {
      if (isSignUp) {
        // --- User Registration ---
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) {
          if (signUpError.message.includes('already registered')) {
            throw new Error('This username is already taken.');
          }
          throw signUpError;
        }

        // If signup is successful and session is provided immediately
        if (data?.session) {
          onLoginSuccess();
        } else {
          // Attempt immediate login if session was not automatically established
          const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
          if (signInError) throw signInError;
          onLoginSuccess();
        }
      } else {
        // --- User Authentication ---
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
          throw new Error('Invalid Username or Password.');
        }
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isSupabaseConfigured()) {
    return <div className="error">Configuration Error: Supabase connection missing!</div>;
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Wedding Budget Planner</h1>
        <p className="login-subtitle">
          {isSignUp ? 'Create a New Account' : 'Welcome Back'}
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className="error-message" style={{ color: '#d9534f', marginBottom: '10px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Please wait...' : (isSignUp ? 'Register & Start' : 'Sign In')}
          </button>
        </form>

        <button 
          className="toggle-button" 
          onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
        >
          {isSignUp 
            ? 'Already have an account? Sign In' 
            : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
};

export default Login;