const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/notes_app';

  try {
    console.log(`Connecting to MongoDB at: ${uri}...`);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // Quick timeout if no local server
    });

    isConnected = true;
    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    isConnected = false;
    console.warn(`! MongoDB Connection Warning: ${error.message}`);
    console.log(
      'ℹ Running with In-Memory fallback mode: All Auth & CRUD APIs will function seamlessly without external database setup.'
    );
    console.log(
      'ℹ (To connect to persistent MongoDB, provide a valid MONGO_URI in server/.env, e.g. MongoDB Atlas connection string)'
    );
    return false;
  }
};

const getIsConnected = () => isConnected;

module.exports = { connectDB, getIsConnected };
