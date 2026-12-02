import React, { useState, useEffect } from 'react';

const PASTEL_COLORS = [
  { id: 'lime', label: 'Pistachio', bg: '#ebf5d5' },
  { id: 'pink', label: 'Soft Pink', bg: '#fce0ec' },
  { id: 'green', label: 'Mint Green', bg: '#dcf5d6' },
  { id: 'peach', label: 'Peach', bg: '#fee8cd' },
  { id: 'purple', label: 'Lavender', bg: '#ede8ff' },
  { id: 'blue', label: 'Sky Blue', bg: '#daf0fe' },
];

export const NoteModal = ({ isOpen, onClose, onSubmit, initialNote = null }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockPassword, setLockPassword] = useState('');
  const [color, setColor] = useState('lime');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialNote) {
      setTitle(initialNote.title || '');
      setContent(initialNote.content || '');
      setTagsInput(initialNote.tags ? initialNote.tags.join(', ') : '');
      setIsPinned(Boolean(initialNote.isPinned));
      setIsLocked(Boolean(initialNote.isLocked));
      setLockPassword(initialNote.lockPassword || '');
      setColor(initialNote.color || 'lime');
    } else {
      setTitle('');
      setContent('');
      setTagsInput('');
      setIsPinned(false);
      setIsLocked(false);
      setLockPassword('');
      setColor('lime');
    }
    setError('');
  }, [initialNote, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Note title is required');
      return;
    }
    if (!content.trim()) {
      setError('Note content is required');
      return;
    }
    if (isLocked && !lockPassword.trim()) {
      setError('Please provide a password to lock this note');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        tags,
        isPinned,
        isLocked,
        lockPassword: isLocked ? lockPassword.trim() : '',
        color,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save note');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay-custom" onClick={onClose}>
      <div className="modal-card-custom" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <h2 className="modal-title-custom">
            {initialNote ? 'Edit Note' : 'Create Note'}
          </h2>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ padding: '10px 16px', background: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', borderRadius: '12px', fontSize: '0.88rem', marginBottom: '18px' }}>
              {error}
            </div>
          )}

          <div className="form-field">
            <label className="form-label-custom">Title</label>
            <input
              type="text"
              className="form-input-custom"
              placeholder="e.g. lorem ipsum, project ideas, meeting recap"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-field">
            <label className="form-label-custom">Content</label>
            <textarea
              className="form-textarea-custom"
              placeholder="Write your note description here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label-custom">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-input-custom"
              placeholder="e.g. work, design, sprint"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginTop: '10px' }}>
            <div>
              <label className="form-label-custom">Card Color</label>
              <div className="color-swatches">
                {PASTEL_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-swatch-circle ${color === c.id ? 'selected' : ''}`}
                    style={{ backgroundColor: c.bg }}
                    onClick={() => setColor(c.id)}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="pin-pastel-checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--brand-purple)', cursor: 'pointer' }}
              />
              <label htmlFor="pin-pastel-checkbox" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-title)', cursor: 'pointer' }}>
                Pin to top
              </label>
            </div>
          </div>

          {/* Password Protection Toggle & Input */}
          <div
            style={{
              marginTop: '16px',
              padding: '12px 16px',
              background: isLocked ? 'rgba(108, 92, 231, 0.08)' : 'rgba(0, 0, 0, 0.02)',
              borderRadius: '16px',
              border: '1px solid',
              borderColor: isLocked ? 'rgba(108, 92, 231, 0.25)' : 'var(--border-subtle)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.1rem' }}>🔒</span>
                <div>
                  <label htmlFor="lock-checkbox" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-title)', cursor: 'pointer', display: 'block' }}>
                    Password Protect Note
                  </label>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-timestamp)' }}>
                    Require a password to view or edit this note
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                id="lock-checkbox"
                checked={isLocked}
                onChange={(e) => setIsLocked(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--brand-purple)', cursor: 'pointer' }}
              />
            </div>

            {isLocked && (
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(108, 92, 231, 0.2)' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: '6px' }}>
                  Set Note Password / PIN:
                </label>
                <input
                  type="password"
                  className="form-input-custom"
                  placeholder="Enter password to protect this note"
                  value={lockPassword}
                  onChange={(e) => setLockPassword(e.target.value)}
                  required={isLocked}
                />
              </div>
            )}
          </div>

          <div className="modal-actions-row">
            <button type="button" className="btn-secondary-custom" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary-custom" disabled={submitting}>
              {submitting ? 'Saving...' : initialNote ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
