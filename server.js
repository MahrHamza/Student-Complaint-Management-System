
const dns = require('node:dns');

const originalResolveTxt = dns.promises.resolveTxt.bind(dns.promises);

dns.promises.resolveTxt = async function (hostname) {
  try {
    return await originalResolveTxt(hostname);
  } catch (error) {
    const isTimeout =
      error.code === 'ETIMEOUT' ||
      error.code === 'TIMEOUT' ||
      error.code === dns.TIMEOUT;

    if (
      !isTimeout ||
      hostname !== 'studentcomplaintmanagem.wqfttyt.mongodb.net'
    ) {
      throw error;
    }

    console.log('Normal DNS TXT lookup timed out. Trying HTTPS fallback...');

    const response = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(hostname)}&type=TXT`
    );

    if (!response.ok) {
      throw new Error('HTTPS DNS fallback failed.');
    }

    const result = await response.json();

    if (result.Status !== 0 || !result.Answer) {
      throw new Error('MongoDB TXT record not found through HTTPS DNS.');
    }

    const records = result.Answer
      .filter(record => record.type === 16)
      .map(record => [record.data]);

    if (records.length === 0) {
      throw new Error('No MongoDB TXT records returned.');
    }

    console.log('MongoDB TXT record resolved through HTTPS successfully.');

    return records;
  }
};


require('dotenv').config();

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const connectDB = require('./config/db');
const User = require('./models/User');
const Complaint = require('./models/Complaint');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'student-complaint-local-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

app.use(express.static(path.join(__dirname)));

const publicUser = user => ({
  id: user.id,
  name: user.name,
  dept: user.dept,
  role: user.role
});

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: 'Please log in first.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  next();
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Student Complaint Management System API is running.'
  });
});

// Get current logged-in user
app.get('/api/auth/me', (req, res) => {
  if (!req.session.user) {
    return res.json({ user: null });
  }
  res.json({ user: req.session.user });
});

// Student registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { id, name, dept, pass } = req.body;

    if (!id || !name || !pass) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    if (String(pass).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const registrationId = String(id).trim().toUpperCase();

    const existingUser = await User.findOne({ id: registrationId });

    if (existingUser) {
      return res.status(409).json({
        message: 'This registration number already has an account. Please log in.'
      });
    }

    const hashedPassword = await bcrypt.hash(String(pass), 12);

    const user = await User.create({
      id: registrationId,
      name: String(name).trim(),
      dept: dept || '',
      role: 'student',
      pass: hashedPassword
    });

    res.status(201).json({
      message: 'Account created. Please log in.',
      user: publicUser(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const id = String(req.body.id || '').trim().toUpperCase();
    const password = String(req.body.pass || '');
    const role = req.body.role;

    const user = await User.findOne({ id, role });

    if (!user) {
      return res.status(401).json({
        message: 'Wrong ID, password or role. Check and try again.'
      });
    }

    let passwordCorrect = false;

    // Support the old demo admin password once, then upgrade it to a hash.
    if (user.pass.startsWith('$2')) {
      passwordCorrect = await bcrypt.compare(password, user.pass);
    } else {
      passwordCorrect = password === user.pass;

      if (passwordCorrect) {
        user.pass = await bcrypt.hash(password, 12);
        await user.save();
      }
    }

    if (!passwordCorrect) {
      return res.status(401).json({
        message: 'Wrong ID, password or role. Check and try again.'
      });
    }

    req.session.user = publicUser(user);

    res.json({
      message: 'Login successful.',
      user: req.session.user
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(error => {
    if (error) {
      return res.status(500).json({ message: 'Could not log out.' });
    }

    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully.' });
  });
});

// Get complaints
app.get('/api/complaints', requireLogin, async (req, res) => {
  try {
    const filter = req.session.user.role === 'admin'
      ? {}
      : { sid: req.session.user.id };

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Could not fetch complaints.' });
  }
});

// Submit complaint
app.post('/api/complaints', requireLogin, async (req, res) => {
  try {
    if (req.session.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can submit complaints.' });
    }

    const { category, priority, subject, desc } = req.body;

    if (!category || !subject || !desc) {
      return res.status(400).json({ message: 'Please fill all complaint fields.' });
    }

    const lastComplaint = await Complaint.findOne({
      id: /^UL-\d+$/
    }).sort({ createdAt: -1 });

    const lastNumber = lastComplaint
      ? parseInt(lastComplaint.id.slice(3), 10) || 0
      : 0;

    const complaintId = 'UL-' + String(lastNumber + 1).padStart(4, '0');

    const complaint = await Complaint.create({
      id: complaintId,
      sid: req.session.user.id,
      sname: req.session.user.name,
      dept: req.session.user.dept || '',
      category,
      priority: ['Low', 'Medium', 'High'].includes(priority) ? priority : 'Medium',
      subject: String(subject).trim(),
      desc: String(desc).trim(),
      status: 'Pending',
      response: '',
      date: new Date().toLocaleDateString('en-GB')
    });

    res.status(201).json({
      message: 'Complaint submitted successfully.',
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: 'Could not submit complaint.' });
  }
});

// Admin updates complaint status and response
app.put('/api/complaints/:id', requireAdmin, async (req, res) => {
  try {
    const { status, response } = req.body;
    const allowedStatuses = ['Pending', 'In Review', 'Resolved', 'Rejected'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid complaint status.' });
    }

    const complaint = await Complaint.findOneAndUpdate(
      { id: req.params.id },
      { status, response: response || '' },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    res.json({ message: 'Complaint updated.', complaint });
  } catch (error) {
    res.status(500).json({ message: 'Could not update complaint.' });
  }
});

// Delete complaint
app.delete('/api/complaints/:id', requireLogin, async (req, res) => {
  try {
    const filter = { id: req.params.id };

    if (req.session.user.role !== 'admin') {
      filter.sid = req.session.user.id;
      filter.status = 'Pending';
    }

    const complaint = await Complaint.findOneAndDelete(filter);

    if (!complaint) {
      return res.status(404).json({
        message: 'Complaint not found or it cannot be withdrawn.'
      });
    }

    res.json({ message: 'Complaint deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Could not delete complaint.' });
  }
});

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server could not start:', error.message);
    process.exit(1);
  }
}

startServer();
