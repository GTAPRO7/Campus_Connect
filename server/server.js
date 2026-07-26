// server.js
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' })); 

// Changed to v3 to create a fresh database with the 'role' column
const dbPath = path.resolve(__dirname, 'database_v3.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    // Added 'role' column
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'student',
      university TEXT,
      class TEXT,
      phone TEXT,
      avatar TEXT
    )`);
  }
});

// --- Auth Endpoints ---
app.post('/api/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required' });

  // TEST TRICK: Automatically assign 'admin' role if email contains 'admin'
  const role = email.toLowerCase().includes('admin') ? 'admin' : 'student';

  const query = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`;
  db.run(query, [name, email, password, role], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) return res.status(409).json({ error: 'Email is already registered' });
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(201).json({ message: 'User created successfully', userId: this.lastID });
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!user || user.password !== password) return res.status(401).json({ error: 'Email or password is incorrect' });
    
    const { password: _, ...userData } = user;
    res.status(200).json({ message: 'Login successful', user: userData });
  });
});

// --- Profile & Admin Endpoints ---
app.get('/api/users', (req, res) => {
  const { name } = req.query;
  db.all('SELECT id, name, email, role, university, class, phone, avatar FROM users WHERE name = ?', [name], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// NEW: Get all users for admin dashboard
app.get('/api/users/all', (req, res) => {
  db.all('SELECT id, name, email, role, university, class, phone FROM users', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// NEW: Admin create user (allows setting the role directly)
app.post('/api/admin/users', (req, res) => {
  const { name, email, password, role } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const userRole = role || 'student';
  const query = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`;
  
  db.run(query, [name, email, password, userRole], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Email is already registered' });
      }
      return res.status(500).json({ error: 'Database error' });
    }
    // Return the newly created user data so the frontend can add it to the table instantly
    res.status(201).json({ 
      id: this.lastID, 
      name, 
      email, 
      role: userRole 
    });
  });
});

app.patch('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, university, class: studentClass, phone, avatar } = req.body;
  const query = `UPDATE users SET name = ?, email = ?, university = ?, class = ?, phone = ?, avatar = ? WHERE id = ?`;
  db.run(query, [name, email, university, studentClass, phone, avatar, id], function(err) {
    if (err) return res.status(500).json({ error: 'Failed to update profile' });
    res.json({ message: 'Profile updated successfully' });
  });
});

// NEW: Delete a user
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: 'Failed to delete user' });
    res.json({ message: 'User deleted successfully' });
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));