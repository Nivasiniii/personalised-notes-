const express = require('express');
const router = express.Router();
const {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  restoreNote,
  emptyTrash,
  duplicateNote,
  togglePinNote,
} = require('../controllers/noteController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getNotes)
  .post(createNote);

// Trash route (must precede /:id)
router.delete('/trash/empty', emptyTrash);

router.route('/:id')
  .get(getNoteById)
  .put(updateNote)
  .delete(deleteNote);

router.patch('/:id/pin', togglePinNote);
router.patch('/:id/restore', restoreNote);
router.post('/:id/duplicate', duplicateNote);

module.exports = router;
