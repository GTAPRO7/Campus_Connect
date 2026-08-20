const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// --- NEW IMPORTS FOR FILE OPERATIONS ---

const fs = require('fs').promises;
const path = require('path');
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// --- FILE SYSTEM LOGGER UTILITY ---

const logFilePath = path.join(__dirname, 'campus_audit_log.txt');
// Helper function to handle CREATE, WRITE, and APPEND

async function logActivity(message) {
const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
const logEntry = `[${timestamp}] ${message}\n`;

  try {
    // 1, 2, & 3: CREATE, WRITE, and APPEND
    // fs.appendFile will automatically create the file if it doesn't exist
    await fs.appendFile(logFilePath, logEntry, 'utf8');
  } catch (err) {
    console.error("Failed to write to audit log:", err);
  }
}
// --- MongoDB Connection & Schema ---

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB.');
    await logActivity("SYSTEM: Server started and connected to MongoDB.");
    try {
      const adminExists = await User.findOne({ role: 'admin' });
      if (!adminExists) {
        await User.create({
          name: 'Master Admin',
          email: 'admin@university.in',
          password: 'admin@123',
          role: 'admin'
        });
        console.log('Admin account check complete. Seeded master admin.');
        await logActivity("SYSTEM: Default Master Admin account created.");
      }
    } catch (seedErr) {
      console.error('Error seeding admin user:', seedErr);
    }
  })
  .catch((err) => console.error('Error connecting to MongoDB:', err));

// Define User Schema

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' },
  university: { type: String, default: null },
  class: { type: String, default: null },
  phone: { type: String, default: null },
  avatar: { type: String, default: null }
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.__v;
  }
});

const User = mongoose.model('User', userSchema);

// --- Auth Endpoints ---

app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required' });
  try {
    const newUser = await User.create({ name, email, password, role: 'student' });

    // LOGGING: Append to file

    await logActivity(`SIGNUP: New student registered with email: ${email}`);
    res.status(201).json({ message: 'User created successfully', userId: newUser.id });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email is already registered' });
    res.status(500).json({ error: 'Database error' });
  }

});



app.post('/api/login', async (req, res) => {

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Email or password is incorrect' });
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await logActivity(`LOGIN FAILED: Failed attempt for email: ${email}`);
      return res.status(401).json({ error: 'Email or password is incorrect' });
    }

    const userData = user.toJSON();
    delete userData.password;

    // LOGGING: Append to file

    await logActivity(`LOGIN: User logged in: ${email} (${user.role})`);
    res.status(200).json({ message: 'Login successful', user: userData });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }

});



// --- Profile & Admin Endpoints ---

app.get('/api/users', async (req, res) => {
  const { name } = req.query;
  try {
    const query = name ? { name } : {};
    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/users/all', async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



app.post('/api/admin/users', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required' });
  try {
    const newUser = await User.create({ name, email, password, role: role || 'student' });
    await logActivity(`ADMIN ACTION: Admin created new user: ${email} with role: ${role}`);
    res.status(201).json({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email is already registered' });
    res.status(500).json({ error: 'Database error' });
  }
});



app.patch('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, university, class: studentClass, phone, avatar, role, password } = req.body;
  try {
    const updateData = { name, email, university, class: studentClass, phone, avatar, role };
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
    if (!updatedUser) return res.status(404).json({ error: 'User not found' });
    await logActivity(`UPDATE: Profile updated for user ID: ${id}`);
    res.json({ message: 'User updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});



app.delete('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) return res.status(404).json({ error: 'User not found' });
    await logActivity(`ADMIN ACTION: User deleted: ${deletedUser.email}`);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});



// =========================================================================

// --- NEW LOG MANAGEMENT ENDPOINTS (Demonstrating Read, Rename, Delete) ---

// =========================================================================



// 4. READ: Get the contents of the log file

app.get('/api/admin/logs', async (req, res) => {
  try {
    // Check if file exists first
    await fs.access(logFilePath);
    const logs = await fs.readFile(logFilePath, 'utf8');
    res.send(`<pre>${logs}</pre>`); // Sending as basic HTML for easy browser viewing
  } catch (err) {
    res.status(404).json({ error: 'Log file not found or empty.' });
  }
});



// 5. RENAME: Archive the current log file

app.post('/api/admin/logs/archive', async (req, res) => {
  try {
    const archiveName = `campus_audit_archive_${Date.now()}.txt`;
    const archivePath = path.join(__dirname, archiveName);
    await fs.rename(logFilePath, archivePath);
    await logActivity("SYSTEM: Previous log file was archived."); // Creates a fresh log file
    res.json({ message: `Log successfully archived as ${archiveName}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to archive log file. It might not exist.' });
  }
});



// 6. DELETE: Permanently delete the active log file

app.delete('/api/admin/logs/clear', async (req, res) => {
  try {
    await fs.unlink(logFilePath);
    res.json({ message: 'Log file has been permanently deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete log file. It might not exist.' });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));