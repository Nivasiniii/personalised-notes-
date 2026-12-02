import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

export const ProfileModal = ({ isOpen, onClose, notes = [], trashedCount = 0 }) => {
  const { user, updateProfileName, logout } = useAuth();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const getInitials = (name) => {
    if (!name) return 'PS';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    setSaving(true);
    try {
      await updateProfileName(nameInput.trim());
      showToast('Name updated successfully!', 'success');
      setIsEditing(false);
    } catch (err) {
      showToast(err.message || 'Failed to update name', 'error');
    } finally {
      setSaving(false);
    }
  };

  const pinnedCount = notes.filter((n) => n.isPinned).length;
  const totalWords = notes.reduce((acc, n) => {
    return acc + (n.content ? n.content.trim().split(/\s+/).filter(Boolean).length : 0);
  }, 0);

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'October 2026';

  return (
    <div className="modal-overlay-custom" onClick={onClose}>
      <div
        className="modal-card-custom"
        style={{ maxWidth: '480px', textAlign: 'center' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Icon */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Big Avatar */}
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #fbcfe8 0%, #c084fc 100%)',
            border: '4px solid #ffffff',
            boxShadow: '0 8px 24px rgba(108, 92, 231, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.9rem',
            fontWeight: 800,
            color: '#5b21b6',
            margin: '0 auto 16px',
          }}
        >
          {getInitials(user?.name)}
        </div>

        {/* User Name & Inline Edit */}
        {isEditing ? (
          <form onSubmit={handleSaveName} style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '10px' }}>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="form-input-custom"
              style={{ maxWidth: '240px', padding: '8px 14px' }}
              autoFocus
              required
            />
            <button
              type="submit"
              className="btn-primary-custom"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              disabled={saving}
            >
              {saving ? '...' : 'Save'}
            </button>
            <button
              type="button"
              className="btn-secondary-custom"
              style={{ padding: '8px 14px', fontSize: '0.85rem' }}
              onClick={() => {
                setNameInput(user?.name || '');
                setIsEditing(false);
              }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-title)' }}>
              {user?.name || 'Puneet Shakya'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setNameInput(user?.name || '');
                setIsEditing(true);
              }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--brand-purple)',
                fontSize: '0.85rem',
                fontWeight: 600,
                padding: '4px 6px',
                borderRadius: '8px',
              }}
              title="Edit name"
            >
              ✏️
            </button>
          </div>
        )}

        {/* Email & Verified Tag */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.92rem', color: 'var(--text-body)' }}>{user?.email}</span>
          <span style={{ fontSize: '0.74rem', background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700 }}>
            ✓ Verified
          </span>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-timestamp)', marginBottom: '24px' }}>
          Member since {memberSince}
        </p>

        {/* 4 Pastel Stat Cards (2x2 Grid) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
          <div style={{ background: '#ebf5d5', padding: '16px', borderRadius: '18px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#232733' }}>{notes.length}</div>
            <div style={{ fontSize: '0.78rem', color: '#4a5162', fontWeight: 600 }}>Active Notes</div>
          </div>

          <div style={{ background: '#fee8cd', padding: '16px', borderRadius: '18px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#232733' }}>{pinnedCount}</div>
            <div style={{ fontSize: '0.78rem', color: '#4a5162', fontWeight: 600 }}>Pinned Notes</div>
          </div>

          <div style={{ background: '#ede8ff', padding: '16px', borderRadius: '18px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#232733' }}>{totalWords}</div>
            <div style={{ fontSize: '0.78rem', color: '#4a5162', fontWeight: 600 }}>Words Written</div>
          </div>

          <div style={{ background: '#fce0ec', padding: '16px', borderRadius: '18px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#232733' }}>{trashedCount}</div>
            <div style={{ fontSize: '0.78rem', color: '#4a5162', fontWeight: 600 }}>In Trash</div>
          </div>
        </div>

        {/* Actions Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <button
            type="button"
            className="btn-secondary-custom"
            style={{ color: '#ef4444', borderColor: '#fca5a5' }}
            onClick={() => {
              onClose();
              logout();
            }}
          >
            Sign Out
          </button>

          <button
            type="button"
            className="btn-primary-custom"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
