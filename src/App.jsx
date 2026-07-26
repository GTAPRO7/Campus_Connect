import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css'; // This imports all your Tailwind directives and custom animations

// Import your page components
// (Adjust these paths if you placed them inside a 'components' or 'pages' folder)
import CampusConnect from './components/index';
import Login from './components/login';
import Profile from './components/profile';
import AdminUsers from './components/AdminUsers';

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          {/* When the user is at the root URL "/", show the Landing Page */}
          <Route path="/" element={<CampusConnect />} />
          
          {/* When the user goes to "/login", show the Auth Page */}
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Routes>
      </div>
    </Router>
  );
}