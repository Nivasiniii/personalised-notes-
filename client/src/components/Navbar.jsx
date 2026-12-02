import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

export const Navbar = ({
  activeFilter,
  onSelectFilter,
  theme,
  onToggleTheme,
  notes = [],
  trashCount = 0,
  onOpenProfile,
}) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return 'PS';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const handleExportAll = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(notes, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `notes_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('All notes exported as JSON backup', 'success');
    setMenuOpen(false);
  };

  const totalWords = notes.reduce((acc, n) => {
    return acc + (n.content ? n.content.trim().split(/\s+/).filter(Boolean).length : 0);
  }, 0);

  return (
    <header className="header-row">
      {/* Brand: Cute Note icon + Notes text */}
      <div className="brand-section">
        <div className="brand-notebook-icon">
          <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
            <rect x="8" y="10" width="26" height="32" rx="4" fill="#818cf8" transform="rotate(-6 8 10)" opacity="0.6"/>
            <rect x="14" y="6" width="26" height="34" rx="4" fill="#6366f1"/>
            <rect x="18" y="12" width="5" height="5" rx="1.5" fill="#c7d2fe"/>
            <path d="M19.5 14.5L21 16L24 13" stroke="#4338ca" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="26" y="13.5" width="10" height="2" rx="1" fill="#e0e7ff"/>
            <rect x="18" y="20" width="5" height="5" rx="1.5" fill="#c7d2fe"/>
            <path d="M19.5 22.5L21 24L24 21" stroke="#4338ca" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="26" y="21.5" width="10" height="2" rx="1" fill="#e0e7ff"/>
            <rect x="18" y="28" width="5" height="5" rx="1.5" fill="#c7d2fe"/>
            <rect x="26" y="29.5" width="8" height="2" rx="1" fill="#e0e7ff"/>
            <g transform="rotate(-35 34 20)">
              <rect x="30" y="16" width="6" height="18" rx="2" fill="#fbbf24"/>
              <path d="M30 34L33 39L36 34Z" fill="#f59e0b"/>
              <path d="M32 37.5L33 39L34 37.5Z" fill="#78350f"/>
            </g>
          </svg>
        </div>
        <span className="brand-title-text">Notes</span>
      </div>

      {/* User Avatar + Name + Menu */}
      <div className="header-user-section" ref={menuRef}>
        <div
          className="user-profile-badge"
          onClick={onOpenProfile}
          title="Click to view your profile"
          style={{ cursor: 'pointer' }}
        >
          <div className="user-avatar-circle">
            {getInitials(user?.name)}
          </div>
          <span className="user-display-name">
            {user?.name || 'Puneet Shakya'}
          </span>
        </div>

        <button
          className="hamburger-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          title="Open menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="16" y2="17" />
          </svg>
        </button>

        {menuOpen && (
          <div className="menu-dropdown">
            {/* Quick Stats Pill */}
            <div style={{ padding: '8px 12px', fontSize: '0.78rem', color: 'var(--text-timestamp)', borderBottom: '1px solid var(--border-subtle)', marginBottom: '4px' }}>
              📊 {notes.length} notes • {totalWords} words
            </div>

            <button
              className="menu-item"
              onClick={() => {
                onOpenProfile();
                setMenuOpen(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>My Profile</span>
            </button>

            <button
              className="menu-item"
              onClick={() => {
                onSelectFilter('all');
                setMenuOpen(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              <span>All Notes</span>
            </button>

            <button
              className="menu-item"
              onClick={() => {
                onSelectFilter('pinned');
                setMenuOpen(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span>Pinned Notes</span>
            </button>

            <button
              className="menu-item"
              onClick={() => {
                onSelectFilter('trash');
                setMenuOpen(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              <span>Trash ({trashCount})</span>
            </button>

            <button
              className="menu-item"
              onClick={handleExportAll}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Backup All (JSON)</span>
            </button>

            <button
              className="menu-item"
              onClick={() => {
                onToggleTheme();
                setMenuOpen(false);
              }}
            >
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
              <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
            </button>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '6px 0' }} />

            <button
              className="menu-item"
              style={{ color: '#ef4444' }}
              onClick={() => {
                logout();
                setMenuOpen(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
