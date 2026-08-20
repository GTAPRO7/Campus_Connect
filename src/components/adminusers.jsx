import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../App.css';

export default function AdminUsers() {
  const navigate = useNavigate();
  
  // UI States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Data States
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student'
  });

  useEffect(() => {
    // Security check: Kick out non-admins
    const role = localStorage.getItem('userRole');
    if (role !== 'admin') {
      navigate('/profile');
      return;
    }

    fetchUsers();
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/users/all',{
        headers: {
        'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(data);
      } else {
        console.error("Error from server:", data.error);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) return;

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}` // Send token to server
        }
      });

      if (response.ok) {
        setUsers(users.filter(user => user.id !== id));
      } else {
        alert("Failed to delete user.");
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Server error while deleting.");
    }
  };

  // --- NEW: Download Data Handler ---
  const handleDownloadData = () => {
    if (users.length === 0) {
      alert("No data available to download.");
      return;
    }

    // Format the data into a readable text string
    let fileContent = "CampusConnect User Data Export\n";
    fileContent += "================================\n\n";
    
    users.forEach((user, index) => {
      fileContent += `User #${index + 1}\n`;
      fileContent += `Name  : ${user.name}\n`;
      fileContent += `Email : ${user.email}\n`;
      fileContent += `Role  : ${user.role || 'student'}\n`;
      fileContent += `--------------------------------\n`;
    });

    // Create a Blob from the text string
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    // Create a temporary anchor element to trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CampusConnect_Users.txt'; // Name of the downloaded file
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- Modal Handlers ---
  const openAddModal = () => {
    setModalMode('add');
    setFormData({ name: '', email: '', password: '', role: 'student' });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setModalMode('edit');
    setCurrentUserId(user.id);
    setFormData({ 
      name: user.name, 
      email: user.email, 
      password: '', // Leave blank unless they want to change it
      role: user.role || 'student' 
    });
    setFormError("");
    setIsModalOpen(true);
  };

  // --- Form Handlers ---
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (formError) setFormError(""); // Clear errors when typing
  };

  const handleSubmitUser = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name || !formData.email) {
      setFormError("Name and email are required.");
      return;
    }

    // Password is required for adding, but optional for editing
    if (modalMode === 'add' && (!formData.password || formData.password.length < 6)) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (modalMode === 'add') {
        // --- ADD USER ---
        const response = await fetch('http://localhost:5000/api/admin/users', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // Send token
          },
          body: JSON.stringify(formData)
        });
        const data = await response.json();

        if (response.ok) {
          setUsers([...users, data]); // Instantly add to table
          setIsModalOpen(false);
        } else {
          setFormError(data.error || "Failed to create user.");
        }
      } else {
        // --- EDIT USER ---
        const response = await fetch(`http://localhost:5000/api/users/${currentUserId}`, {
          method: 'PATCH',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // Send token
          },
          body: JSON.stringify(formData)
        });
        const data = await response.json();

        if (response.ok) {
          // Instantly update the specific user in the table array
          setUsers(users.map(u => 
            u.id === currentUserId 
              ? { ...u, name: formData.name, email: formData.email, role: formData.role } 
              : u
          ));
          setIsModalOpen(false);
        } else {
          setFormError(data.error || "Failed to update user.");
        }
      }
    } catch (error) {
      console.error("Connection error:", error);
      setFormError("Failed to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('studentAuth');
    localStorage.removeItem('studentName');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.role && user.role.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="bg-slate-50 text-slate-800 font-sans antialiased flex h-screen w-screen overflow-hidden relative">
      
      {/* Background Orbs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none opacity-[0.15]">
        <div className="absolute -top-40 -left-40 w-[30rem] h-[30rem] rounded-full bg-indigo-600 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-[25rem] h-[25rem] rounded-full bg-rose-500 blur-3xl"></div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 flex-shrink-0 flex-col transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 absolute md:relative z-50 h-full shadow-[20px_0_40px_rgba(0,0,0,0.05)] md:shadow-none flex`}>
        <div className="h-20 flex items-center px-8 border-b border-slate-200/50">
          <Link to="/" className="flex items-center space-x-2 group cursor-pointer">
            <span className="font-bold text-2xl bg-gradient-to-r from-indigo-600 to-rose-500 text-transparent bg-clip-text">CampusConnect</span>
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden ml-auto text-slate-400 hover:text-rose-500 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          <Link to="/" className="flex items-center px-4 py-3.5 text-slate-600 hover:bg-indigo-50/80 hover:text-indigo-600 rounded-2xl font-medium transition-all group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path></svg>
            Navigate
          </Link>
          <Link to="/profile" className="flex items-center px-4 py-3.5 text-slate-600 hover:bg-indigo-50/80 hover:text-indigo-600 rounded-2xl font-medium transition-all group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            Student Profile
          </Link>
          <Link to="/admin/users" className="flex items-center px-4 py-3.5 bg-gradient-to-r from-indigo-600 to-rose-500 text-white rounded-2xl font-semibold transition-all shadow-md shadow-indigo-500/20 group">
            <svg className="w-5 h-5 mr-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            Manage Users
          </Link>
        </nav>

        <div className="p-6 border-t border-slate-200/50">
          <button onClick={handleSignOut} className="w-full flex items-center justify-center px-4 py-3 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl font-bold transition-colors group">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden z-10 relative">
        <header className="h-20 glass-panel border-b-0 sm:border-b flex items-center justify-between px-6 sm:px-10 flex-shrink-0 z-20">
          <div className="flex items-center">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-slate-500 hover:text-indigo-600 transition-colors mr-4 bg-white p-2 rounded-lg shadow-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight hidden sm:block">Admin Dashboard</h2>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 z-10 relative">
          <div className="max-w-5xl mx-auto">
            
            {/* Search Bar & Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h3 className="text-xl font-bold text-slate-800">User Management</h3>
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                  <input 
                    type="text" 
                    placeholder="Search users..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500/40 outline-none transition-all shadow-sm"
                  />
                </div>
                
                {/* NEW DOWNLOAD BUTTON */}
                <button 
                  onClick={handleDownloadData}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-4 rounded-xl shadow-sm hover:shadow-md transition-all whitespace-nowrap flex items-center gap-2"
                  title="Download Users as Text File"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                  <span className="hidden sm:inline">Export</span>
                </button>

                {/* ADD USER BUTTON */}
                <button 
                  onClick={openAddModal}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl shadow-sm hover:shadow-md transition-all whitespace-nowrap flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                  <span className="hidden sm:inline">Add User</span>
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                      <th className="px-6 py-4">Name</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map(user => (
                        <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-slate-800">{user.name}</td>
                          <td className="px-6 py-4 text-slate-500">{user.email}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 text-xs font-bold rounded-full ${user.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                              {user.role || 'student'}
                            </span>
                          </td>
                          <td className="px-6 py-4 flex justify-end items-center gap-4">
                            
                            {/* EDIT BUTTON */}
                            <button 
                              onClick={() => openEditModal(user)}
                              className="text-indigo-500 hover:text-indigo-700 font-semibold text-sm transition-colors"
                            >
                              Edit
                            </button>

                            {/* DELETE BUTTON */}
                            <button 
                              onClick={() => handleDelete(user.id, user.name)}
                              disabled={user.role === 'admin'} 
                              className="text-rose-500 hover:text-rose-700 font-semibold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                              Delete
                            </button>
                            
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-slate-500 font-medium">
                          No users found matching "{searchTerm}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* --- ADD/EDIT USER MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsModalOpen(false)}
          ></div>
          
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden transform transition-all fade-in-up">
            <div className="bg-gradient-to-r from-indigo-600 to-rose-500 px-6 py-4 flex justify-between items-center">
              <h3 className="text-white font-bold text-lg">
                {modalMode === 'add' ? 'Create New User' : 'Edit User'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-white/80 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmitUser} className="p-6 sm:p-8 space-y-4">
              
              {formError && (
                <div className="bg-rose-50 text-rose-600 text-sm font-medium px-4 py-3 rounded-xl border border-rose-100 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  placeholder="Name"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  placeholder="user@university.in"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {modalMode === 'add' ? 'Temporary Password' : 'New Password (Optional)'}
                </label>
                <input 
                  type="text" 
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  placeholder={modalMode === 'add' ? "Minimum 6 characters" : "Leave blank to keep current"}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Account Role</label>
                <select 
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                >
                  <option value="student">User</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-1/2 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? 'Saving...' : (modalMode === 'add' ? 'Create User' : 'Save Changes')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}