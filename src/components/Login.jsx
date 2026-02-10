import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import '../styles/Login.css';

const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSignUp, setIsSignUp] = useState(false);

  // Username ko virtual email mein badalne ke liye
  const getVirtualEmail = (name) => `${name.trim().toLowerCase()}@wedding.local`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const email = getVirtualEmail(username);

    try {
      if (isSignUp) {
        // --- Sign Up ---
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) {
          if (signUpError.message.includes('already registered')) {
            throw new Error('Yeh username pehle se majood hai.');
          }
          throw signUpError;
        }

        // Agar signup kamyab ho jaye aur direct session mil jaye
        if (data?.session) {
          onLoginSuccess();
        } else {
          // Agar session nahi mila to foran login try karein
          const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
          if (signInError) throw signInError;
          onLoginSuccess();
        }
      } else {
        // --- Sign In ---
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
          throw new Error('Ghalat Username ya Password.');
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
    return <div className="error">Supabase Config Missing!</div>;
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Wedding Budget Planner</h1>
        <p className="login-subtitle">{isSignUp ? 'Naya Account Banayein' : 'Khush Amdeed'}</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username likhein"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password likhein"
              required
              minLength={6}
            />
          </div>

          {error && <div className="error-message" style={{color: 'red', marginBottom: '10px'}}>{error}</div>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Sabr karein...' : (isSignUp ? 'Register & Start' : 'Sign In')}
          </button>
        </form>

        <button 
          className="toggle-button" 
          onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
        >
          {isSignUp ? 'Pehle se account hai? Sign In' : 'Account nahi hai? Sign Up'}
        </button>
      </div>
    </div>
  );
};

export default Login;