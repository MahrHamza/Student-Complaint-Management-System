const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  sid: { type: String, required: true, index: true },
  sname: { type: String, required: true },
  dept: { type: String, default: '' },
  category: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  subject: { type: String, required: true, maxlength: 90 },
  desc: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'In Review', 'Resolved', 'Rejected'], default: 'Pending' },
  response: { type: String, default: '' },
  date: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
