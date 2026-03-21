import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/App.css';

const LoginPage = () => {
  const { login, register, isLoggedIn } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'register') {
      if (!form.name.trim()) return setError('Full name is required.');
      if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password);
        setSuccessMsg('Registration successful! Please log in.');
        setMode('login');
        setForm(f => ({ ...f, password: '', confirmPassword: '' }));
      }
    } catch (err) {
      let msg = 'Something went wrong. Please try again.';
      if (err.response?.data?.error) {
        msg = err.response.data.error;
      } else if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        msg = 'Cannot connect to server. Please check your internet connection.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setSuccessMsg('');
    setForm({ name: '', email: '', password: '', confirmPassword: '' });
  };

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <div style={styles.page}>
      {/* Background blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoRing}>
            <img 
              src="/logo.png" 
              alt="Solairani Logo" 
              style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'contain', backgroundColor: '#fff', padding: '4px' }} 
            />
          </div>
          <h1 style={styles.title}>Solairani</h1>
          <p style={styles.subtitle}>Scrap Shop Management</p>
        </div>

        {/* Tab Switcher */}
        <div style={styles.tabRow}>
          <button
            style={{ ...styles.tab, ...(mode === 'login' ? styles.tabActive : {}) }}
            onClick={() => switchMode('login')}
          >
            Login
          </button>
          <button
            style={{ ...styles.tab, ...(mode === 'register' ? styles.tabActive : {}) }}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'register' && (
            <div style={styles.group}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text"
                style={styles.input}
                placeholder="e.g. Solairani Kumar"
                value={form.name}
                onChange={handle('name')}
                required
              />
            </div>
          )}

          <div style={styles.group}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              style={styles.input}
              placeholder="you@example.com"
              value={form.email}
              onChange={handle('email')}
              required
            />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              style={styles.input}
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handle('password')}
              required
            />
          </div>

          {mode === 'register' && (
            <div style={styles.group}>
              <label style={styles.label}>Confirm Password</label>
              <input
                type="password"
                style={styles.input}
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handle('confirmPassword')}
                required
              />
            </div>
          )}

          {error && (
            <div style={styles.errorBox}>
              ⚠️ {error}
            </div>
          )}

          {successMsg && (
            <div style={{ ...styles.errorBox, background: 'rgba(34,197,94,0.15)', borderColor: 'rgba(34,197,94,0.4)', color: '#86efac' }}>
              ✅ {successMsg}
            </div>
          )}

          <button
            type="submit"
            style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading
              ? (mode === 'login' ? 'Signing in…' : 'Creating account…')
              : (mode === 'login' ? '🔐 Sign In' : '🚀 Create Account')
            }
          </button>
        </form>

        <p style={styles.switchText}>
          {mode === 'login'
            ? "Don't have an account? "
            : "Already have an account? "}
          <button
            style={styles.switchLink}
            onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Register here' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    position: 'relative',
    overflow: 'hidden',
    padding: '20px',
  },
  blob1: {
    position: 'absolute', top: '-150px', left: '-150px',
    width: '400px', height: '400px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(108,99,255,0.35), transparent 70%)',
    filter: 'blur(40px)',
  },
  blob2: {
    position: 'absolute', bottom: '-150px', right: '-100px',
    width: '350px', height: '350px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(0,212,255,0.25), transparent 70%)',
    filter: 'blur(50px)',
  },
  card: {
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '24px',
    padding: '40px 36px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
    position: 'relative',
    zIndex: 1,
  },
  header: {
    textAlign: 'center',
    marginBottom: '28px',
  },
  logoRing: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: '80px', height: '80px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #6c63ff, #00d4ff)',
    boxShadow: '0 8px 24px rgba(108,99,255,0.5)',
    marginBottom: '16px',
    padding: '3px',
  },
  title: {
    fontSize: '1.8rem', fontWeight: 800,
    background: 'linear-gradient(135deg, #ffffff, #a8b4ff)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    margin: '0 0 4px 0',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', margin: 0,
  },
  tabRow: {
    display: 'flex', gap: '8px',
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '12px', padding: '4px',
    marginBottom: '24px',
  },
  tab: {
    flex: 1, padding: '10px', border: 'none',
    borderRadius: '10px', cursor: 'pointer',
    background: 'transparent', color: 'rgba(255,255,255,0.5)',
    fontWeight: 600, fontSize: '0.95rem', transition: 'all 0.2s',
    fontFamily: 'inherit',
  },
  tabActive: {
    background: 'linear-gradient(135deg, #6c63ff, #5a52d5)',
    color: '#fff',
    boxShadow: '0 4px 12px rgba(108,99,255,0.4)',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  group: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontWeight: 600 },
  input: {
    padding: '12px 16px', borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.14)',
    background: 'rgba(255,255,255,0.07)',
    color: '#fff', fontSize: '0.95rem',
    outline: 'none', width: '100%', boxSizing: 'border-box',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s',
  },
  errorBox: {
    background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
    borderRadius: '10px', padding: '12px 14px',
    color: '#fca5a5', fontSize: '0.88rem',
  },
  btn: {
    padding: '14px', borderRadius: '12px', border: 'none',
    background: 'linear-gradient(135deg, #6c63ff, #00d4ff)',
    color: '#fff', fontSize: '1rem', fontWeight: 700,
    cursor: 'pointer', transition: 'all 0.2s',
    boxShadow: '0 6px 20px rgba(108,99,255,0.4)',
    fontFamily: 'inherit',
    marginTop: '4px',
  },
  switchText: {
    textAlign: 'center', color: 'rgba(255,255,255,0.45)',
    fontSize: '0.88rem', marginTop: '20px', marginBottom: 0,
  },
  switchLink: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: '#a8b4ff', fontWeight: 600, fontSize: '0.88rem',
    textDecoration: 'underline', fontFamily: 'inherit',
  },
};

export default LoginPage;
