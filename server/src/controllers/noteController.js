const mongoose = require('mongoose');
const Note = require('../models/Note');
const { memoryStore, generateId, saveStore } = require('../config/memoryStore');
const { getIsConnected } = require('../config/db');

// Helper to sanitize tags
const sanitizeTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags
      .map((t) => String(t).trim().toLowerCase())
      .filter((t) => t.length > 0);
  }
  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
  }
  return [];
};

// @desc    Get all notes for authenticated user
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res) => {
  try {
    const userId = req.user._id;
    const { search, tag, pinned, trashed } = req.query;
    const showTrashed = trashed === 'true';

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      const query = { user: userId, isTrashed: showTrashed };

      if (search && search.trim()) {
        const regex = new RegExp(search.trim(), 'i');
        query.$or = [{ title: regex }, { content: regex }];
      }

      if (tag && tag.trim()) {
        query.tags = tag.trim().toLowerCase();
      }

      if (pinned !== undefined) {
        query.isPinned = pinned === 'true';
      }

      const notes = await Note.find(query).sort({
        isPinned: -1,
        updatedAt: -1,
      });

      return res.status(200).json({
        success: true,
        count: notes.length,
        notes,
      });
    } else {
      let userNotes = memoryStore.notes.filter(
        (n) => String(n.user) === String(userId) && Boolean(n.isTrashed) === showTrashed
      );

      if (search && search.trim()) {
        const term = search.trim().toLowerCase();
        userNotes = userNotes.filter(
          (n) =>
            n.title.toLowerCase().includes(term) ||
            n.content.toLowerCase().includes(term)
        );
      }

      if (tag && tag.trim()) {
        const targetTag = tag.trim().toLowerCase();
        userNotes = userNotes.filter((n) =>
          n.tags.some((t) => t.toLowerCase() === targetTag)
        );
      }

      if (pinned !== undefined) {
        const isPin = pinned === 'true';
        userNotes = userNotes.filter((n) => n.isPinned === isPin);
      }

      userNotes.sort((a, b) => {
        if (a.isPinned !== b.isPinned) return b.isPinned ? 1 : -1;
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
      });

      return res.status(200).json({
        success: true,
        count: userNotes.length,
        notes: userNotes,
      });
    }
  } catch (error) {
    console.error('getNotes error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notes',
    });
  }
};

// @desc    Get single note by ID
// @route   GET /api/notes/:id
// @access  Private
const getNoteById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid note ID format' });
      }

      const note = await Note.findById(id);
      if (!note) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      if (String(note.user) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You cannot view notes created by another user',
        });
      }

      return res.status(200).json({ success: true, note });
    } else {
      const note = memoryStore.notes.find((n) => String(n._id) === String(id));
      if (!note) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      if (String(note.user) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You cannot view notes created by another user',
        });
      }

      return res.status(200).json({ success: true, note });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error fetching note' });
  }
};

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res) => {
  try {
    const userId = req.user._id;
    const { title, content, tags, isPinned, color, isLocked, lockPassword } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a note title',
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide note content',
      });
    }

    const cleanTags = sanitizeTags(tags);

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      const note = await Note.create({
        user: userId,
        title: title.trim(),
        content: content.trim(),
        tags: cleanTags,
        isPinned: Boolean(isPinned),
        isTrashed: false,
        color: color || 'lime',
        isLocked: Boolean(isLocked),
        lockPassword: lockPassword || '',
      });

      return res.status(201).json({
        success: true,
        message: 'Note created successfully',
        note,
      });
    } else {
      const now = new Date().toISOString();
      const newNote = {
        _id: generateId(),
        user: userId,
        title: title.trim(),
        content: content.trim(),
        tags: cleanTags,
        isPinned: Boolean(isPinned),
        isTrashed: false,
        color: color || 'lime',
        isLocked: Boolean(isLocked),
        lockPassword: lockPassword || '',
        createdAt: now,
        updatedAt: now,
      };

      memoryStore.notes.unshift(newNote);

      return res.status(201).json({
        success: true,
        message: 'Note created successfully',
        note: newNote,
      });
    }
  } catch (error) {
    console.error('createNote error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create note',
    });
  }
};

// @desc    Update an existing note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { title, content, tags, isPinned, color, isTrashed, isLocked, lockPassword } = req.body;

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid note ID format' });
      }

      const note = await Note.findById(id);
      if (!note) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      if (String(note.user) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You cannot modify notes created by another user',
        });
      }

      if (title !== undefined) note.title = title.trim();
      if (content !== undefined) note.content = content.trim();
      if (tags !== undefined) note.tags = sanitizeTags(tags);
      if (isPinned !== undefined) note.isPinned = Boolean(isPinned);
      if (isTrashed !== undefined) note.isTrashed = Boolean(isTrashed);
      if (color !== undefined) note.color = color;
      if (isLocked !== undefined) note.isLocked = Boolean(isLocked);
      if (lockPassword !== undefined) note.lockPassword = lockPassword;

      const updatedNote = await note.save();

      return res.status(200).json({
        success: true,
        message: 'Note updated successfully',
        note: updatedNote,
      });
    } else {
      const noteIndex = memoryStore.notes.findIndex(
        (n) => String(n._id) === String(id)
      );

      if (noteIndex === -1) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      const note = memoryStore.notes[noteIndex];
      if (String(note.user) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You cannot modify notes created by another user',
        });
      }

      const updatedNote = {
        ...note,
        title: title !== undefined ? title.trim() : note.title,
        content: content !== undefined ? content.trim() : note.content,
        tags: tags !== undefined ? sanitizeTags(tags) : note.tags,
        isPinned: isPinned !== undefined ? Boolean(isPinned) : note.isPinned,
        isTrashed: isTrashed !== undefined ? Boolean(isTrashed) : note.isTrashed,
        color: color !== undefined ? color : note.color,
        isLocked: isLocked !== undefined ? Boolean(isLocked) : note.isLocked,
        lockPassword: lockPassword !== undefined ? lockPassword : note.lockPassword,
        updatedAt: new Date().toISOString(),
      };

      memoryStore.notes[noteIndex] = updatedNote;

      return res.status(200).json({
        success: true,
        message: 'Note updated successfully',
        note: updatedNote,
      });
    }
  } catch (error) {
    console.error('updateNote error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update note',
    });
  }
};

// @desc    Delete or soft-delete (Trash) note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const permanent = req.query.permanent === 'true';

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid note ID format' });
      }

      const note = await Note.findById(id);
      if (!note) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      if (String(note.user) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You cannot delete notes created by another user',
        });
      }

      // If permanent requested or already trashed, permanently remove
      if (permanent || note.isTrashed) {
        await Note.findByIdAndDelete(id);
        return res.status(200).json({
          success: true,
          message: 'Note permanently deleted',
          id,
        });
      } else {
        // Move to trash
        note.isTrashed = true;
        note.isPinned = false;
        await note.save();
        return res.status(200).json({
          success: true,
          message: 'Note moved to Trash',
          id,
          note,
        });
      }
    } else {
      const noteIndex = memoryStore.notes.findIndex(
        (n) => String(n._id) === String(id)
      );

      if (noteIndex === -1) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      const note = memoryStore.notes[noteIndex];
      if (String(note.user) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You cannot delete notes created by another user',
        });
      }

      if (permanent || note.isTrashed) {
        memoryStore.notes.splice(noteIndex, 1);
        return res.status(200).json({
          success: true,
          message: 'Note permanently deleted',
          id,
        });
      } else {
        note.isTrashed = true;
        note.isPinned = false;
        note.updatedAt = new Date().toISOString();
        return res.status(200).json({
          success: true,
          message: 'Note moved to Trash',
          id,
          note,
        });
      }
    }
  } catch (error) {
    console.error('deleteNote error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete note',
    });
  }
};

// @desc    Restore note from trash
// @route   PATCH /api/notes/:id/restore
// @access  Private
const restoreNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      const note = await Note.findById(id);
      if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
      if (String(note.user) !== String(userId)) return res.status(403).json({ success: false, message: 'Access denied' });

      note.isTrashed = false;
      const saved = await note.save();
      return res.status(200).json({ success: true, message: 'Note restored', note: saved });
    } else {
      const note = memoryStore.notes.find((n) => String(n._id) === String(id));
      if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
      if (String(note.user) !== String(userId)) return res.status(403).json({ success: false, message: 'Access denied' });

      note.isTrashed = false;
      note.updatedAt = new Date().toISOString();
      return res.status(200).json({ success: true, message: 'Note restored', note });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to restore note' });
  }
};

// @desc    Empty trash (permanently delete all trashed notes for user)
// @route   DELETE /api/notes/trash/empty
// @access  Private
const emptyTrash = async (req, res) => {
  try {
    const userId = req.user._id;

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      await Note.deleteMany({ user: userId, isTrashed: true });
      return res.status(200).json({ success: true, message: 'Trash emptied' });
    } else {
      memoryStore.notes = memoryStore.notes.filter(
        (n) => !(String(n.user) === String(userId) && n.isTrashed === true)
      );
      return res.status(200).json({ success: true, message: 'Trash emptied' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to empty trash' });
  }
};

// @desc    Duplicate a note
// @route   POST /api/notes/:id/duplicate
// @access  Private
const duplicateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      const original = await Note.findById(id);
      if (!original) return res.status(404).json({ success: false, message: 'Note not found' });
      if (String(original.user) !== String(userId)) return res.status(403).json({ success: false, message: 'Access denied' });

      const clone = await Note.create({
        user: userId,
        title: `${original.title} (Copy)`,
        content: original.content,
        tags: [...original.tags],
        isPinned: false,
        isTrashed: false,
        color: original.color,
      });

      return res.status(201).json({ success: true, message: 'Note duplicated', note: clone });
    } else {
      const original = memoryStore.notes.find((n) => String(n._id) === String(id));
      if (!original) return res.status(404).json({ success: false, message: 'Note not found' });
      if (String(original.user) !== String(userId)) return res.status(403).json({ success: false, message: 'Access denied' });

      const now = new Date().toISOString();
      const clone = {
        _id: generateId(),
        user: userId,
        title: `${original.title} (Copy)`,
        content: original.content,
        tags: [...original.tags],
        isPinned: false,
        isTrashed: false,
        color: original.color,
        createdAt: now,
        updatedAt: now,
      };

      memoryStore.notes.unshift(clone);
      return res.status(201).json({ success: true, message: 'Note duplicated', note: clone });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to duplicate note' });
  }
};

// @desc    Toggle note pin status
// @route   PATCH /api/notes/:id/pin
// @access  Private
const togglePinNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (getIsConnected() && mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid note ID format' });
      }

      const note = await Note.findById(id);
      if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
      if (String(note.user) !== String(userId)) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      note.isPinned = !note.isPinned;
      const updatedNote = await note.save();

      return res.status(200).json({
        success: true,
        message: `Note ${updatedNote.isPinned ? 'pinned' : 'unpinned'} successfully`,
        note: updatedNote,
      });
    } else {
      const noteIndex = memoryStore.notes.findIndex((n) => String(n._id) === String(id));
      if (noteIndex === -1) return res.status(404).json({ success: false, message: 'Note not found' });

      const note = memoryStore.notes[noteIndex];
      if (String(note.user) !== String(userId)) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      note.isPinned = !note.isPinned;
      note.updatedAt = new Date().toISOString();

      return res.status(200).json({
        success: true,
        message: `Note ${note.isPinned ? 'pinned' : 'unpinned'} successfully`,
        note,
      });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to toggle pin' });
  }
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  restoreNote,
  emptyTrash,
  duplicateNote,
  togglePinNote,
};
