const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error('Could not create data directory:', err);
  }
}

// Load existing data from file if present
let initialUsers = [];
let initialNotes = [];

if (fs.existsSync(DATA_FILE)) {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.users)) initialUsers = parsed.users;
    if (Array.isArray(parsed.notes)) initialNotes = parsed.notes;
    console.log(`💾 Loaded ${initialUsers.length} users and ${initialNotes.length} notes from persistent disk storage.`);
  } catch (err) {
    console.error('Error reading persistent store.json:', err);
  }
}

// Collections in memory
const memoryStore = {
  users: initialUsers,
  notes: initialNotes,
};

// Save to disk function
const saveStore = () => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(
        {
          users: memoryStore.users,
          notes: memoryStore.notes,
        },
        null,
        2
      ),
      'utf8'
    );
  } catch (err) {
    console.error('Error writing persistent store.json:', err);
  }
};

// Automatically persist changes to disk every 1.5 seconds
setInterval(saveStore, 1500);

// Helper ID generator
const generateId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36);

module.exports = {
  memoryStore,
  saveStore,
  generateId,
};
