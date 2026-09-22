// =====================================
// Smart Agro - Unified Backend Server
// =====================================

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================
// MIDDLEWARE
// =====================================
app.use(cors());
app.use(express.json());

// Serve frontend files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// =====================================
// DATABASE CONNECTIONS
// (NO deprecated options – Node 24 compatible)
// =====================================

// Login / Signup DB
const loginDB = mongoose.createConnection(process.env.MONGO_LOGIN_URI);
loginDB.on('connected', () => {
  console.log('✅ Login DB connected');
});
loginDB.on('error', err => {
  console.error('❌ Login DB error:', err);
});

// Contact Us DB
const contactDB = mongoose.createConnection(process.env.MONGO_CONTACT_URI);
contactDB.on('connected', () => {
  console.log('✅ Contact DB connected');
});
contactDB.on('error', err => {
  console.error('❌ Contact DB error:', err);
});

// =====================================
// SCHEMAS & MODELS
// =====================================

// User Schema (Login)
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

const User = loginDB.model('User', userSchema);

// Contact Schema
const contactSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  email:   { type: String, required: true },
  phone:   String,
  subject: { type: String, required: true },
  message: { type: String, required: true },
  date:    { type: Date, default: Date.now }
});

const Contact = contactDB.model('Contact', contactSchema);

// =====================================
// ROUTES
// =====================================

// Signup
app.post('/signup', async (req, res) => {
  const { fullName, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists!' });
    }

    await new User({ fullName, email, password }).save();
    res.json({ message: 'Account created successfully!' });

  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials!' });
    }

    res.json({
      message: 'Login successful!',
      user: user.fullName
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Contact Us
app.post('/api/contact', async (req, res) => {
  try {
    await new Contact(req.body).save();
    res.json({ message: 'Message sent successfully!' });

  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Default Route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// =====================================
// START SERVER
// =====================================
app.listen(PORT, () => {
  console.log(`🚀 Smart Agro Server running at http://localhost:${PORT}`);
});
