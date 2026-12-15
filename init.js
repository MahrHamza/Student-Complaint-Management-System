require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');

async function initialize() {
  try {
    await connectDB();
    const admin = await User.findOne({ id: 'ADMIN' });
    if (!admin) {
      await User.create({
        id: 'ADMIN',
        name: 'Administrator',
        role: 'admin',
        pass: 'admin123'
      });
      console.log('Demo admin account created: admin / admin123');
    } else {
      console.log('Admin account already exists.');
    }
    process.exitCode = 0;
  } catch (error) {
    console.error('Database initialization failed:', error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = require('mongoose');
    await mongoose.disconnect().catch(() => {});
  }
}

initialize();
