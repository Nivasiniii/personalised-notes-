const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Index for fast lookup by user
    },
    title: {
      type: String,
      required: [true, 'Please provide a note title'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    content: {
      type: String,
      required: [true, 'Please provide note content'],
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true, // Index for fast tag filtering
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    isTrashed: {
      type: Boolean,
      default: false,
      index: true,
    },
    color: {
      type: String,
      default: 'default', // default, blue, green, yellow, purple, amber, rose, lime, pink, peach, lavender
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    lockPassword: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient user-based search and sorting
noteSchema.index({ user: 1, isPinned: -1, updatedAt: -1 });

module.exports = mongoose.model('Note', noteSchema);
