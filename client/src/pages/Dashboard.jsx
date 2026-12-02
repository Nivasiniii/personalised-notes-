import React, { useState, useEffect, useMemo } from 'react';
import { notesApi } from '../services/api';
import { Navbar } from '../components/Navbar';
import { NoteCard } from '../components/NoteCard';
import { NoteModal } from '../components/NoteModal';
import { ProfileModal } from '../components/ProfileModal';
import { LockModal } from '../components/LockModal';
import { useToast } from '../components/Toast';

const COLOR_ROTATION = ['lime', 'pink', 'green', 'peach', 'purple', 'blue'];

export const Dashboard = ({ theme, onToggleTheme }) => {
  const [notes, setNotes] = useState([]);
  const [trashedNotes, setTrashedNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'pinned', 'trash'
  const [selectedTag, setSelectedTag] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [unlockedNoteIds, setUnlockedNoteIds] = useState([]);
  const [lockModalState, setLockModalState] = useState({
    isOpen: false,
    note: null,
    mode: 'unlock',
  });

  const { showToast } = useToast();

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const isTrashView = activeFilter === 'trash';
      const res = await notesApi.getNotes({
        search: search.trim() || undefined,
        tag: selectedTag || undefined,
        pinned: activeFilter === 'pinned' ? 'true' : undefined,
        trashed: isTrashView ? 'true' : 'false',
      });
      setNotes(res.notes || []);

      // Also get trash count if not in trash view
      if (!isTrashView) {
        const trashRes = await notesApi.getNotes({ trashed: 'true' });
        setTrashedNotes(trashRes.notes || []);
      }
    } catch (err) {
      console.error('Failed to load notes:', err);
      showToast(err.message || 'Failed to fetch notes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes();
    }, 150);
    return () => clearTimeout(timer);
  }, [search, selectedTag, activeFilter]);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const set = new Set();
    notes.forEach((n) => {
      if (Array.isArray(n.tags)) {
        n.tags.forEach((t) => set.add(t));
      }
    });
    return Array.from(set);
  }, [notes]);

  // Sorted notes
  const sortedNotes = useMemo(() => {
    const list = [...notes];
    list.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return b.isPinned ? 1 : -1;
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });
    return list;
  }, [notes]);

  const handleCreateOrUpdate = async (noteData) => {
    if (editingNote) {
      const res = await notesApi.updateNote(editingNote._id, noteData);
      setNotes((prev) =>
        prev.map((n) => (n._id === editingNote._id ? res.note : n))
      );
      showToast('Note updated successfully', 'success');
    } else {
      const res = await notesApi.createNote(noteData);
      setNotes((prev) => [res.note, ...prev]);
      showToast('Note created successfully', 'success');
    }
    setEditingNote(null);
  };

  const handleDelete = async (id, permanent = false) => {
    const confirmMsg = permanent
      ? 'Permanently delete this note? This cannot be undone.'
      : 'Move this note to Trash?';

    if (window.confirm(confirmMsg)) {
      try {
        await notesApi.deleteNote(id, permanent);
        setNotes((prev) => prev.filter((n) => n._id !== id));
        if (permanent) {
          showToast('Note permanently deleted', 'info');
        } else {
          showToast('Note moved to Trash', 'info');
          setTrashedNotes((prev) => [{}, ...prev]);
        }
      } catch (err) {
        showToast(err.message || 'Failed to delete note', 'error');
      }
    }
  };

  const handleRestore = async (id) => {
    try {
      await notesApi.restoreNote(id);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      showToast('Note restored from Trash', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to restore note', 'error');
    }
  };

  const handleEmptyTrash = async () => {
    if (window.confirm('Empty trash permanently? All trashed notes will be lost.')) {
      try {
        await notesApi.emptyTrash();
        setNotes([]);
        setTrashedNotes([]);
        showToast('Trash emptied', 'info');
      } catch (err) {
        showToast(err.message || 'Failed to empty trash', 'error');
      }
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await notesApi.duplicateNote(id);
      setNotes((prev) => [res.note, ...prev]);
      showToast('Note duplicated', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to duplicate note', 'error');
    }
  };

  const handleChangeColor = async (id, newColor) => {
    try {
      const res = await notesApi.updateNote(id, { color: newColor });
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? { ...n, color: newColor } : n))
      );
    } catch (err) {
      showToast('Failed to update color', 'error');
    }
  };

  const handleTogglePin = async (id) => {
    try {
      const res = await notesApi.togglePin(id);
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? res.note : n))
      );
      showToast(
        res.note.isPinned ? 'Note pinned to top' : 'Note unpinned',
        'info'
      );
    } catch (err) {
      showToast(err.message || 'Failed to toggle pin', 'error');
    }
  };

  // Interactive Checklist Checkbox toggling
  const handleToggleCheckItem = async (note, lineIdx, isChecked) => {
    const lines = note.content.split('\n');
    const targetLine = lines[lineIdx];
    if (!targetLine) return;

    if (isChecked) {
      // Uncheck
      lines[lineIdx] = targetLine.replace(/\[[xX]\]/, '[ ]');
    } else {
      // Check
      lines[lineIdx] = targetLine.replace(/\[\s?\]/, '[x]');
    }

    const updatedContent = lines.join('\n');
    // Optimistic UI update
    setNotes((prev) =>
      prev.map((n) => (n._id === note._id ? { ...n, content: updatedContent } : n))
    );

    try {
      await notesApi.updateNote(note._id, { content: updatedContent });
    } catch (err) {
      console.error('Failed to sync checklist:', err);
    }
  };

  // Lock & Password Handlers
  const handleOpenLockModal = (note, mode = 'unlock') => {
    setLockModalState({
      isOpen: true,
      note,
      mode,
    });
  };

  const handleLockNote = async (noteId, password) => {
    const res = await notesApi.updateNote(noteId, {
      isLocked: true,
      lockPassword: password,
    });
    setNotes((prev) =>
      prev.map((n) => (n._id === noteId ? res.note : n))
    );
    // Auto unlock for current session when user sets the password
    setUnlockedNoteIds((prev) => Array.from(new Set([...prev, noteId])));
  };

  const handleUnlockNote = (noteId) => {
    setUnlockedNoteIds((prev) => Array.from(new Set([...prev, noteId])));
  };

  const handleRemoveLock = async (noteId) => {
    const res = await notesApi.updateNote(noteId, {
      isLocked: false,
      lockPassword: '',
    });
    setNotes((prev) =>
      prev.map((n) => (n._id === noteId ? res.note : n))
    );
    setUnlockedNoteIds((prev) => prev.filter((id) => id !== noteId));
  };

  const handleRelock = (noteId) => {
    setUnlockedNoteIds((prev) => prev.filter((id) => id !== noteId));
  };

  const getColorClass = (note, index) => {
    if (note.color && note.color !== 'default') {
      return `color-${note.color}`;
    }
    return `color-${COLOR_ROTATION[index % COLOR_ROTATION.length]}`;
  };

  const isTrashView = activeFilter === 'trash';

  return (
    <div>
      {/* Decorative Floating 3D Spheres (Matching Reference) */}
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="orb orb-3" aria-hidden="true" />
      <div className="orb orb-4" aria-hidden="true" />
      <div className="orb orb-5" aria-hidden="true" />
      <div className="orb orb-6" aria-hidden="true" />

      <div className="notes-app-container">
        {/* Top Navbar */}
        <Navbar
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          theme={theme}
          onToggleTheme={onToggleTheme}
          notes={notes}
          trashCount={trashedNotes.length}
          onOpenProfile={() => setIsProfileOpen(true)}
        />

        {/* Trash Mode Notification Banner */}
        {isTrashView && (
          <div
            style={{
              maxWidth: '620px',
              margin: '-20px auto 30px',
              padding: '12px 20px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#b91c1c',
              fontSize: '0.9rem',
              fontWeight: 600,
            }}
          >
            <span>🗑️ Viewing Trash Can ({notes.length} notes)</span>
            {notes.length > 0 && (
              <button
                type="button"
                onClick={handleEmptyTrash}
                style={{
                  background: '#ef4444',
                  color: '#ffffff',
                  padding: '6px 14px',
                  borderRadius: '12px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: 'none',
                }}
              >
                Empty Trash
              </button>
            )}
          </div>
        )}

        {/* Centered Pill Search Input */}
        <div className="search-wrapper-center">
          <span className="search-icon-inside">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            className="search-pill"
            placeholder={isTrashView ? 'Search deleted notes...' : 'Search notes'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="search-clear-cross"
              onClick={() => setSearch('')}
              title="Clear"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}

          {/* Floating 3D Note Badge on right side */}
          <div className="floating-3d-badge" aria-hidden="true">
            <span className="aa-text">Aa</span>
            <div className="badge-lines" />
            <div className="badge-lines" style={{ width: '20px' }} />
          </div>
        </div>

        {/* Tag Filters Strip */}
        {!isTrashView && allTags.length > 0 && (
          <div className="tags-filter-strip">
            <button
              type="button"
              className={`filter-chip ${selectedTag === '' ? 'active' : ''}`}
              onClick={() => setSelectedTag('')}
            >
              All
            </button>
            {allTags.map((tag) => (
              <button
                key={`tag-chip-${tag}`}
                type="button"
                className={`filter-chip ${selectedTag === tag ? 'active' : ''}`}
                onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Notes Grid (Masonry 3-column Layout) */}
        {loading && notes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-timestamp)' }}>
            Loading your notes...
          </div>
        ) : sortedNotes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', background: '#ffffff', borderRadius: '28px', maxWidth: '520px', margin: '20px auto', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-title)', marginBottom: '8px' }}>
              {isTrashView ? 'Trash is empty' : search || selectedTag ? 'No matching notes' : 'No notes yet'}
            </h3>
            <p style={{ color: 'var(--text-body)', fontSize: '0.92rem', marginBottom: '20px' }}>
              {isTrashView
                ? 'Deleted notes will appear here.'
                : search || selectedTag
                ? 'Try adjusting your search criteria.'
                : 'Click the purple + button below to create your first note!'}
            </p>
            {isTrashView ? (
              <button
                className="btn-secondary-custom"
                onClick={() => setActiveFilter('all')}
              >
                Back to All Notes
              </button>
            ) : search || selectedTag ? (
              <button
                className="btn-secondary-custom"
                onClick={() => {
                  setSearch('');
                  setSelectedTag('');
                }}
              >
                Clear Search
              </button>
            ) : (
              <button
                className="btn-primary-custom"
                onClick={() => {
                  setEditingNote(null);
                  setIsModalOpen(true);
                }}
              >
                Create Note
              </button>
            )}
          </div>
        ) : (
          <div className="notes-masonry">
            {sortedNotes.map((note, index) => (
              <NoteCard
                key={note._id}
                note={note}
                colorClass={getColorClass(note, index)}
                isTrashView={isTrashView}
                isUnlocked={unlockedNoteIds.includes(note._id)}
                onOpenLockModal={handleOpenLockModal}
                onEdit={(n) => {
                  if (n.isLocked && !unlockedNoteIds.includes(n._id)) {
                    handleOpenLockModal(n, 'unlock');
                    return;
                  }
                  setEditingNote(n);
                  setIsModalOpen(true);
                }}
                onDelete={handleDelete}
                onRestore={handleRestore}
                onDuplicate={handleDuplicate}
                onChangeColor={handleChangeColor}
                onToggleCheckItem={handleToggleCheckItem}
                onTogglePin={handleTogglePin}
                onSelectTag={(t) => setSelectedTag(t)}
              />
            ))}
          </div>
        )}

        {/* Floating Action Button (+) */}
        {!isTrashView && (
          <button
            className="fab-create-btn"
            onClick={() => {
              setEditingNote(null);
              setIsModalOpen(true);
            }}
            title="Create New Note"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        )}
      </div>

      {/* Note Creation / Edit Modal */}
      <NoteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialNote={editingNote}
      />

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        notes={notes}
        trashedCount={trashedNotes.length}
      />

      {/* Lock / Password Modal */}
      <LockModal
        isOpen={lockModalState.isOpen}
        onClose={() => setLockModalState({ isOpen: false, note: null, mode: 'unlock' })}
        note={lockModalState.note}
        mode={lockModalState.mode}
        onLock={handleLockNote}
        onUnlock={handleUnlockNote}
        onRemoveLock={handleRemoveLock}
        onRelock={handleRelock}
      />
    </div>
  );
};
