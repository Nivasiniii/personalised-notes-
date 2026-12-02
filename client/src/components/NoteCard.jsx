import React, { useState } from 'react';
import { useToast } from './Toast';

const PASTEL_PALETTE = [
  { id: 'lime', bg: '#ebf5d5', label: 'Pistachio' },
  { id: 'pink', bg: '#fce0ec', label: 'Pink' },
  { id: 'green', bg: '#dcf5d6', label: 'Mint' },
  { id: 'peach', bg: '#fee8cd', label: 'Peach' },
  { id: 'purple', bg: '#ede8ff', label: 'Lavender' },
  { id: 'blue', bg: '#daf0fe', label: 'Sky' },
];

export const NoteCard = ({
  note,
  onEdit,
  onDelete,
  onTogglePin,
  onSelectTag,
  onDuplicate,
  onRestore,
  onChangeColor,
  onToggleCheckItem,
  isTrashView = false,
  colorClass = 'color-default',
  isUnlocked = false,
  onOpenLockModal,
}) => {
  const { showToast } = useToast();
  const [showColorPicker, setShowColorPicker] = useState(false);

  const isNoteLocked = Boolean(note.isLocked);
  const isContentHidden = isNoteLocked && !isUnlocked;

  const formatLastOpened = (isoDate) => {
    if (!isoDate) return 'recently';
    const date = new Date(isoDate);
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes}`;
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    if (isContentHidden) {
      showToast('Unlock note first to copy its content', 'error');
      if (onOpenLockModal) onOpenLockModal(note, 'unlock');
      return;
    }
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    showToast('Note copied to clipboard!', 'success');
  };

  const handleDownload = (e) => {
    e.stopPropagation();
    if (isContentHidden) {
      showToast('Unlock note first to export it', 'error');
      if (onOpenLockModal) onOpenLockModal(note, 'unlock');
      return;
    }
    const element = document.createElement('a');
    const file = new Blob([`${note.title}\n\n${note.content}\n\nTags: ${(note.tags || []).join(', ')}`], {
      type: 'text/markdown',
    });
    element.href = URL.createObjectURL(file);
    element.download = `${note.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showToast('Note exported as .md file', 'info');
  };

  const handleEditClick = () => {
    if (isContentHidden) {
      if (onOpenLockModal) onOpenLockModal(note, 'unlock');
      return;
    }
    onEdit(note);
  };

  // Render note content with interactive checkboxes support
  const renderContentWithCheckboxes = () => {
    if (!note.content) return null;
    const lines = note.content.split('\n');

    return lines.map((line, lineIdx) => {
      const match = line.match(/^(\s*(?:-\s*)?\[([ xX])\]\s*)(.*)$/);
      if (match) {
        const isChecked = match[2].toLowerCase() === 'x';
        const taskText = match[3];

        return (
          <div
            key={`line-${lineIdx}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              margin: '3px 0',
              cursor: isTrashView ? 'default' : 'pointer',
            }}
            onClick={() => {
              if (!isTrashView && onToggleCheckItem) {
                onToggleCheckItem(note, lineIdx, isChecked);
              }
            }}
          >
            <input
              type="checkbox"
              checked={isChecked}
              readOnly
              style={{
                width: '16px',
                height: '16px',
                accentColor: 'var(--brand-purple)',
                cursor: 'pointer',
              }}
            />
            <span
              style={{
                textDecoration: isChecked ? 'line-through' : 'none',
                opacity: isChecked ? 0.6 : 1,
              }}
            >
              {taskText}
            </span>
          </div>
        );
      }
      return (
        <div key={`line-${lineIdx}`}>
          {line || <br />}
        </div>
      );
    });
  };

  return (
    <article className={`pastel-note-card ${colorClass}`}>
      <div>
        {/* Top Header Row */}
        <div className="card-top-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h3 className="card-title">{note.title}</h3>
            {isNoteLocked && (
              isUnlocked ? (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: '#dcfce7',
                    color: '#15803d',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    cursor: 'pointer',
                  }}
                  onClick={() => onOpenLockModal && onOpenLockModal(note, 'manage')}
                  title="Unlocked for this session. Click to manage."
                >
                  🔓 Unlocked
                </span>
              ) : (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: '#fee2e2',
                    color: '#dc2626',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    cursor: 'pointer',
                  }}
                  onClick={() => onOpenLockModal && onOpenLockModal(note, 'unlock')}
                  title="Password Protected. Click to unlock."
                >
                  🔒 Locked
                </span>
              )
            )}
          </div>

          {!isTrashView && (
            <button
              type="button"
              className={`pin-toggle-btn ${note.isPinned ? 'pinned' : ''}`}
              onClick={() => onTogglePin(note._id)}
              title={note.isPinned ? 'Unpin note' : 'Pin note to top'}
            >
              {note.isPinned ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              )}
            </button>
          )}
        </div>

        {/* Card Body - Content or Locked Placeholder */}
        {isContentHidden ? (
          <div
            style={{
              padding: '20px 14px',
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.55)',
              borderRadius: '16px',
              border: '1.5px dashed rgba(108, 92, 231, 0.25)',
              margin: '12px 0',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onClick={() => onOpenLockModal && onOpenLockModal(note, 'unlock')}
            title="Click to enter password and view note"
          >
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #ede8ff 0%, #c4b5fd 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 8px',
                boxShadow: '0 4px 12px rgba(108, 92, 231, 0.15)',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-title)', marginBottom: '3px' }}>
              Password Protected Note
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-timestamp)', marginBottom: '10px' }}>
              Click to unlock and view content
            </div>
            <button
              type="button"
              className="btn-primary-custom"
              style={{
                padding: '5px 12px',
                fontSize: '0.78rem',
                borderRadius: '10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenLockModal) onOpenLockModal(note, 'unlock');
              }}
            >
              <span>Unlock 🔓</span>
            </button>
          </div>
        ) : (
          <div className="card-body-text">{renderContentWithCheckboxes()}</div>
        )}

        {/* Tags */}
        {note.tags && note.tags.length > 0 && (
          <div className="card-tags">
            {note.tags.map((tag, idx) => (
              <span
                key={`${note._id}-tag-${idx}`}
                className="card-tag-pill"
                onClick={() => onSelectTag && onSelectTag(tag)}
                title={`Filter by tag: #${tag}`}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer info and actions */}
      <div className="card-footer-info">
        <span>{formatLastOpened(note.updatedAt || note.createdAt)}</span>

        <div className="card-actions-group">
          {isTrashView ? (
            <>
              <button
                type="button"
                className="card-action-btn"
                onClick={() => onRestore(note._id)}
                title="Restore note from Trash"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                </svg>
              </button>
              <button
                type="button"
                className="card-action-btn delete-btn"
                onClick={() => onDelete(note._id, true)}
                title="Permanently Delete"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </>
          ) : (
            <>
              {/* Lock / Password Protection Action */}
              <button
                type="button"
                className="card-action-btn"
                onClick={() => {
                  if (!onOpenLockModal) return;
                  if (!isNoteLocked) {
                    onOpenLockModal(note, 'lock');
                  } else if (!isUnlocked) {
                    onOpenLockModal(note, 'unlock');
                  } else {
                    onOpenLockModal(note, 'manage');
                  }
                }}
                title={
                  !isNoteLocked
                    ? 'Lock note with password'
                    : !isUnlocked
                    ? 'Unlock note'
                    : 'Manage lock (Relock or remove password)'
                }
              >
                {isNoteLocked ? (
                  isUnlocked ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  )
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                )}
              </button>

              {/* Quick Palette Picker */}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="card-action-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowColorPicker(!showColorPicker);
                  }}
                  title="Change note color"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.992 6.386 17.5 2 12 2z" />
                  </svg>
                </button>

                {showColorPicker && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '34px',
                      right: '0',
                      background: '#ffffff',
                      borderRadius: '12px',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                      padding: '6px',
                      display: 'flex',
                      gap: '6px',
                      zIndex: 30,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {PASTEL_PALETTE.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: p.bg,
                          border: '1px solid rgba(0,0,0,0.1)',
                          cursor: 'pointer',
                        }}
                        title={p.label}
                        onClick={() => {
                          onChangeColor(note._id, p.id);
                          setShowColorPicker(false);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Duplicate Note */}
              <button
                type="button"
                className="card-action-btn"
                onClick={() => onDuplicate(note._id)}
                title="Duplicate note"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              </button>

              {/* Copy to Clipboard */}
              <button
                type="button"
                className="card-action-btn"
                onClick={handleCopy}
                title="Copy text"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                </svg>
              </button>

              {/* Export as Markdown */}
              <button
                type="button"
                className="card-action-btn"
                onClick={handleDownload}
                title="Export .md"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>

              {/* Edit */}
              <button
                type="button"
                className="card-action-btn"
                onClick={handleEditClick}
                title="Edit note"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>

              {/* Delete / Move to Trash */}
              <button
                type="button"
                className="card-action-btn delete-btn"
                onClick={() => onDelete(note._id)}
                title="Move to Trash"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
};
