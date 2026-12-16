const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true, uppercase: true },
  name: { type: String, required: true, trim: true },
  dept: { type: String, default: '' },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  // Store a password hash here when database authentication is connected.
  pass: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
