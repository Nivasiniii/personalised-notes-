import React, { useState, useEffect } from 'react';
import { useToast } from './Toast';

export const LockModal = ({
  isOpen,
  onClose,
  note,
  mode = 'unlock', // 'lock' | 'unlock' | 'manage'
  onLock,
  onUnlock,
  onRemoveLock,
  onRelock,
}) => {
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError('');
  }, [isOpen, mode, note]);

  if (!isOpen || !note) return null;

  const handleSetLock = async (e) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Please enter a password');
      return;
    }

    if (password.length < 3) {
      setError('Password must be at least 3 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await onLock(note._id, password.trim());
      showToast('Note locked with password 🔒', 'success');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to lock note');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('Please enter the password');
      return;
    }

    if (password === note.lockPassword) {
      onUnlock(note._id);
      showToast('Note unlocked 🔓', 'success');
      onClose();
    } else {
      setError('Incorrect password. Please try again.');
    }
  };

  const handleRemoveLock = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== note.lockPassword) {
      setError('Incorrect password. Enter the correct password to remove protection.');
      return;
    }

    setLoading(true);
    try {
      await onRemoveLock(note._id);
      showToast('Password protection removed', 'info');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to remove lock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay-custom" onClick={onClose}>
      <div
        className="modal-card-custom"
        style={{ maxWidth: '420px', textAlign: 'center' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Big Lock Icon with Gradient Circle */}
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: mode === 'unlock'
              ? 'linear-gradient(135deg, #ede8ff 0%, #c4b5fd 100%)'
              : mode === 'manage'
              ? 'linear-gradient(135deg, #dcfce7 0%, #86efac 100%)'
              : 'linear-gradient(135deg, #fee2e2 0%, #fca5a5 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 24px rgba(108, 92, 231, 0.15)',
          }}
        >
          {mode === 'manage' ? (
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 9.9-1" />
            </svg>
          ) : (
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={mode === 'lock' ? '#dc2626' : '#6d28d9'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          )}
        </div>

        {/* Modal Title */}
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-title)', marginBottom: '6px' }}>
          {mode === 'lock' && 'Lock this Note'}
          {mode === 'unlock' && 'Unlock Note'}
          {mode === 'manage' && 'Note Lock Settings'}
        </h2>

        {/* Subtitle */}
        <p style={{ fontSize: '0.88rem', color: 'var(--text-body)', marginBottom: '20px', lineHeight: 1.45 }}>
          {mode === 'lock' && `Set a password to protect "${note.title}". You'll need it to view or edit this note.`}
          {mode === 'unlock' && `Enter password to view "${note.title}".`}
          {mode === 'manage' && `"${note.title}" is protected. Choose an action below.`}
        </p>

        {/* Error message */}
        {error && (
          <div
            style={{
              padding: '10px 14px',
              background: '#fef2f2',
              color: '#dc2626',
              borderRadius: '12px',
              fontSize: '0.86rem',
              fontWeight: 500,
              marginBottom: '16px',
              border: '1px solid #fecaca',
              textAlign: 'left',
            }}
          >
            {error}
          </div>
        )}

        {/* MODE: LOCK (Set password) */}
        {mode === 'lock' && (
          <form onSubmit={handleSetLock} style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: '6px' }}>
                Set Password / PIN
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input-custom"
                  style={{ width: '100%', paddingRight: '42px' }}
                  placeholder="e.g. 1234 or mysecret"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#9ca3af',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: '6px' }}>
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input-custom"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary-custom" style={{ flex: 1 }} onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn-primary-custom" style={{ flex: 1 }} disabled={loading}>
                {loading ? 'Locking...' : 'Lock Note 🔒'}
              </button>
            </div>
          </form>
        )}

        {/* MODE: UNLOCK */}
        {mode === 'unlock' && (
          <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: '6px' }}>
                Enter Password
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input-custom"
                  style={{ width: '100%', paddingRight: '42px' }}
                  placeholder="Enter note password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#9ca3af',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" className="btn-secondary-custom" style={{ flex: 1 }} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary-custom" style={{ flex: 1 }}>
                Unlock Note 🔓
              </button>
            </div>
          </form>
        )}

        {/* MODE: MANAGE (Already unlocked in session) */}
        {mode === 'manage' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Relock Button */}
            <button
              type="button"
              className="btn-secondary-custom"
              style={{
                width: '100%',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontWeight: 700,
              }}
              onClick={() => {
                onRelock(note._id);
                showToast('Note re-locked 🔒', 'info');
                onClose();
              }}
            >
              <span>🔒</span>
              <span>Re-lock Note Now (Hide Content)</span>
            </button>

            {/* Remove Lock Section */}
            <div
              style={{
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '16px',
                textAlign: 'left',
              }}
            >
              <p style={{ fontSize: '0.84rem', fontWeight: 700, color: '#dc2626', marginBottom: '8px' }}>
                Remove Protection Permanently
              </p>
              <form onSubmit={handleRemoveLock} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input-custom"
                  placeholder="Enter current password to remove lock"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="btn-secondary-custom"
                  style={{
                    color: '#dc2626',
                    borderColor: '#fca5a5',
                    background: '#fef2f2',
                    padding: '10px',
                    fontWeight: 700,
                  }}
                  disabled={loading}
                >
                  {loading ? 'Removing...' : 'Remove Password Protection'}
                </button>
              </form>
            </div>

            <button type="button" className="btn-secondary-custom" onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
