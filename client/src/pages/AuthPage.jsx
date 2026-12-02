import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin && !name.trim()) {
      setError('Please provide your full name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
        showToast('Welcome back! 👋', 'success');
      } else {
        await register(name, email, password);
        showToast('Account created successfully! 🎉', 'success');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <div style={styles.page}>
      {/* ── Left Panel: Branding ── */}
      <div style={styles.leftPanel}>
        {/* Decorative blobs */}
        <div style={styles.blob1} />
        <div style={styles.blob2} />
        <div style={styles.blob3} />

        <div style={styles.leftContent}>
          {/* Logo */}
          <div style={styles.logoWrap}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>

          <h1 style={styles.brandName}>NotesFlow</h1>
          <p style={styles.brandTagline}>Your personal space to think,<br />write, and stay organized.</p>

          {/* Feature pills */}
          <div style={styles.featureList}>
            {[
              { icon: '🔒', text: 'Secure & private' },
              { icon: '📌', text: 'Pin important notes' },
              { icon: '🏷️', text: 'Tag & filter easily' },
              { icon: '🌙', text: 'Dark & light mode' },
            ].map((f) => (
              <div key={f.text} style={styles.featurePill}>
                <span>{f.icon}</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel: Form ── */}
      <div style={styles.rightPanel}>
        <div style={styles.formCard}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={styles.formTitle}>
              {isLogin ? 'Welcome back 👋' : 'Get started free'}
            </h2>
            <p style={styles.formSubtitle}>
              {isLogin
                ? 'Sign in to your NotesFlow account'
                : 'Create your account — no credit card needed'}
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div style={styles.errorBox}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Name field (register only) */}
            {!isLogin && (
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Full Name</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    style={styles.input}
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoFocus={!isLogin}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email Address</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <input
                  type="email"
                  style={styles.input}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus={isLogin}
                />
              </div>
            </div>

            {/* Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  style={{ ...styles.input, paddingRight: '44px' }}
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.eyeBtn}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.submitBtn,
                opacity: loading ? 0.8 : 1,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                  <span style={styles.spinner} />
                  Please wait...
                </span>
              ) : (
                isLogin ? 'Sign In →' : 'Create Account →'
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>or</span>
            <span style={styles.dividerLine} />
          </div>

          {/* Switch mode */}
          <p style={styles.switchText}>
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            {' '}
            <button type="button" onClick={switchMode} style={styles.switchLink}>
              {isLogin ? 'Sign up free' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>

      {/* Spinner keyframe style */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes authFadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

const styles = {
  page: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    background: '#f8f9ff',
  },

  /* ── Left Panel ── */
  leftPanel: {
    flex: '0 0 42%',
    background: 'linear-gradient(145deg, #4f46e5 0%, #7c3aed 50%, #9333ea 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  blob1: {
    position: 'absolute', top: '-80px', right: '-80px',
    width: '320px', height: '320px', borderRadius: '50%',
    background: 'rgba(255,255,255,0.08)',
  },
  blob2: {
    position: 'absolute', bottom: '-60px', left: '-60px',
    width: '260px', height: '260px', borderRadius: '50%',
    background: 'rgba(255,255,255,0.06)',
  },
  blob3: {
    position: 'absolute', top: '50%', left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '400px', height: '400px', borderRadius: '50%',
    background: 'rgba(255,255,255,0.03)',
  },
  leftContent: {
    position: 'relative', zIndex: 1,
    padding: '48px',
    display: 'flex', flexDirection: 'column', gap: '20px',
  },
  logoWrap: {
    width: '60px', height: '60px', borderRadius: '18px',
    background: 'rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: '8px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
  },
  brandName: {
    fontSize: '2.6rem', fontWeight: 800,
    color: 'white', letterSpacing: '-0.03em',
    margin: 0, lineHeight: 1.1,
  },
  brandTagline: {
    fontSize: '1rem', color: 'rgba(255,255,255,0.8)',
    lineHeight: 1.65, margin: 0,
    fontWeight: 400,
  },
  featureList: {
    display: 'flex', flexDirection: 'column', gap: '12px',
    marginTop: '12px',
  },
  featurePill: {
    display: 'flex', alignItems: 'center', gap: '12px',
    background: 'rgba(255,255,255,0.12)',
    backdropFilter: 'blur(8px)',
    padding: '10px 18px', borderRadius: '50px',
    color: 'white', width: 'fit-content',
  },

  /* ── Right Panel ── */
  rightPanel: {
    flex: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 24px',
    background: '#f8f9ff',
  },
  formCard: {
    width: '100%', maxWidth: '420px',
    background: 'white',
    borderRadius: '24px',
    padding: '44px 40px',
    boxShadow: '0 4px 40px rgba(79, 70, 229, 0.10), 0 1px 3px rgba(0,0,0,0.04)',
    animation: 'authFadeIn 0.4s ease',
  },
  formTitle: {
    fontSize: '1.75rem', fontWeight: 800,
    color: '#111827', letterSpacing: '-0.02em',
    margin: '0 0 8px',
  },
  formSubtitle: {
    fontSize: '0.92rem', color: '#6b7280',
    margin: 0, lineHeight: 1.5,
  },

  /* Error */
  errorBox: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '12px 16px',
    background: '#fef2f2', color: '#dc2626',
    borderRadius: '12px', fontSize: '0.86rem',
    fontWeight: 500, marginBottom: '20px',
    border: '1px solid #fecaca',
  },

  /* Form */
  form: {
    display: 'flex', flexDirection: 'column', gap: '20px',
  },
  fieldGroup: {
    display: 'flex', flexDirection: 'column', gap: '7px',
  },
  label: {
    fontSize: '0.84rem', fontWeight: 600,
    color: '#374151', letterSpacing: '0.01em',
  },
  inputWrap: {
    position: 'relative', display: 'flex', alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute', left: '14px',
    color: '#9ca3af', display: 'flex', alignItems: 'center',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    padding: '12px 14px 12px 42px',
    border: '1.5px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '0.94rem',
    color: '#111827',
    background: '#fafafa',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  eyeBtn: {
    position: 'absolute', right: '14px',
    background: 'none', border: 'none',
    cursor: 'pointer', color: '#9ca3af',
    display: 'flex', alignItems: 'center', padding: 0,
  },

  /* Submit */
  submitBtn: {
    width: '100%', padding: '14px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    color: 'white', border: 'none',
    borderRadius: '12px', fontSize: '1rem',
    fontWeight: 700, cursor: 'pointer',
    marginTop: '4px',
    boxShadow: '0 4px 20px rgba(79, 70, 229, 0.35)',
    transition: 'transform 0.15s, box-shadow 0.15s',
    fontFamily: 'inherit',
    letterSpacing: '0.01em',
  },
  spinner: {
    width: '16px', height: '16px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.7s linear infinite',
  },

  /* Divider */
  divider: {
    display: 'flex', alignItems: 'center', gap: '12px',
    margin: '28px 0 20px',
  },
  dividerLine: {
    flex: 1, height: '1px', background: '#e5e7eb',
  },
  dividerText: {
    fontSize: '0.8rem', color: '#9ca3af', fontWeight: 500,
  },

  /* Switch */
  switchText: {
    textAlign: 'center', fontSize: '0.9rem',
    color: '#6b7280', margin: 0,
  },
  switchLink: {
    background: 'none', border: 'none',
    color: '#4f46e5', fontWeight: 700,
    cursor: 'pointer', fontSize: '0.9rem',
    textDecoration: 'underline', fontFamily: 'inherit',
    padding: 0,
  },
};
