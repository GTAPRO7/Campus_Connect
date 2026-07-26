import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../App.css';

export default function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // UI States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);

  // Data States
  const [userId, setUserId] = useState(null);
  const [profile, setProfile] = useState({
    name: 'Loading...',
    email: 'loading@university.edu',
    university: '',
    class: '',
    phone: '',
    avatar: 'https://ui-avatars.com/api/?name=Student&background=e0e7ff&color=4f46e5&size=200&bold=true'
  });
  
  // Backup state for canceling edits
  const [originalProfile, setOriginalProfile] = useState({});

  // Fetch user data on mount
  useEffect(() => {
    const loggedInName = localStorage.getItem('studentName');
    const isLoggedIn = localStorage.getItem('studentAuth');

    if (!isLoggedIn || !loggedInName) {
      navigate('/login');
      return;
    }

    // Fetch this specific user from our Express SQLite server
    fetch(`http://localhost:5000/api/users?name=${loggedInName}`)
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) {
          const user = data[0];
          setUserId(user.id);
          
          const loadedData = {
            ...profile,
            name: user.name,
            email: user.email,
            university: user.university || '',
            class: user.class || '',
            phone: user.phone || '',
            avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=e0e7ff&color=4f46e5&size=200&bold=true`
          };
          
          setProfile(loadedData);
          setOriginalProfile(loadedData);
        }
      })
      .catch(err => console.error("Failed to fetch user data:", err));
  }, [navigate]);

  // Handlers
  const handleInputChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleEditClick = () => {
    setOriginalProfile(profile);
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    setProfile(originalProfile);
    setIsEditing(false);
  };

  const handleSaveSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // PATCH updates the profile in the SQLite database
      const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });

      if (response.ok) {
        localStorage.setItem('studentName', profile.name);
        
        setOriginalProfile(profile);
        setIsEditing(false);
        
        // Trigger Toast
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } else {
        alert("Failed to save profile changes.");
      }
    } catch (error) {
      console.error("Failed to save profile:", error);
      alert("Failed to connect to the database.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfile({ ...profile, avatar: event.target.result });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('studentAuth');
    localStorage.removeItem('studentName');
    navigate('/login');
  };

  return (
    <div className="bg-slate-50 text-slate-800 font-sans antialiased selection:bg-indigo-500 selection:text-white flex h-screen w-screen overflow-hidden relative">
      
      {/* Background Orbs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none opacity-[0.15]">
        <div className="absolute -top-40 -left-40 w-[30rem] h-[30rem] rounded-full bg-indigo-600 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-[25rem] h-[25rem] rounded-full bg-rose-500 blur-3xl"></div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 flex-shrink-0 flex-col transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 absolute md:relative z-50 h-full shadow-[20px_0_40px_rgba(0,0,0,0.05)] md:shadow-none flex`}>
        <div className="h-20 flex items-center px-8 border-b border-slate-200/50">
          <Link to="/" className="flex items-center space-x-2 group cursor-pointer">
            <img src="src/assets/images/logo.png" alt="CampusNav Logo" className="h-10 w-auto group-hover:scale-105 transition-transform" />
            <span className="font-bold text-2xl bg-gradient-to-r from-indigo-600 to-rose-500 text-gradient">CampusConnect</span>
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden ml-auto text-slate-400 hover:text-rose-500 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          <Link to="/" className="flex items-center px-4 py-3.5 text-slate-600 hover:bg-indigo-50/80 hover:text-indigo-600 rounded-2xl font-medium transition-all group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path>
            </svg>
            Navigate
          </Link>
          
          <Link to="/profile" className="flex items-center px-4 py-3.5 bg-gradient-to-r from-indigo-600 to-rose-500 text-white rounded-2xl font-semibold transition-all shadow-md shadow-indigo-500/20 group">
            <svg className="w-5 h-5 mr-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            Profile
          </Link>

          {/* NEW: Admin Only Link */}
          {localStorage.getItem('userRole') === 'admin' && (
            <Link to="/admin/users" className="flex items-center px-4 py-3.5 text-slate-600 hover:bg-indigo-50/80 hover:text-indigo-600 rounded-2xl font-medium transition-all group">
              <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
              Manage Users
            </Link>
          )}
        </nav>

        <div className="p-6 border-t border-slate-200/50">
          <button onClick={handleSignOut} className="w-full flex items-center justify-center px-4 py-3 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl font-bold transition-colors group">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden transition-opacity"></div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden z-10 relative">
        <header className="h-20 glass-panel border-b-0 sm:border-b flex items-center justify-between px-6 sm:px-10 flex-shrink-0 z-20">
          <div className="flex items-center">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-slate-500 hover:text-indigo-600 transition-colors mr-4 bg-white p-2 rounded-lg shadow-sm">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
              </svg>
            </button>
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight hidden sm:block">My Account</h2>
          </div>

          <div className="flex items-center space-x-5">
            <div className="hidden sm:flex items-center space-x-2 bg-white/80 px-4 py-2 rounded-full border border-slate-200 shadow-sm backdrop-blur-sm">
              <svg className="w-4 h-4 text-indigo-500 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
              </svg>
              <span className="text-xs font-bold text-slate-600 tracking-wide">0° N</span>
            </div>
            
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-600 to-rose-400 p-[2px]">
              <div className="h-full w-full rounded-full overflow-hidden">
                <img src={profile.avatar} alt="Header Avatar" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 z-10 relative">
          <div className="max-w-5xl mx-auto">
            <div className="mb-4 fade-in-up">
              <p className="text-slate-500 font-medium mt-1">Manage your personal information and university details.</p>
            </div>

            <div className="glass-panel rounded-3xl overflow-hidden shadow-sm border border-slate-200/60 fade-in-up relative" style={{ animationDelay: '100ms' }}>
              <div className="h-24 bg-gradient-to-r from-indigo-600 to-rose-500 relative">
                <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIvPjxwYXRoIGQ9Ik0wIDB2NDBNNDAgMHY0ME0wIDBoNDBNMCA0MGg0MCIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+')]"></div>
              </div>

              <div className="px-6 sm:px-12 pb-6">
                <form onSubmit={handleSaveSubmit} className="flex flex-col md:flex-row gap-8 -mt-12 relative z-10">
                  
                  {/* Left Column: Avatar & Role */}
                  <div className="flex flex-col items-center w-full md:w-1/3">
                    <div 
                      className={`relative rounded-full p-2 bg-white/50 backdrop-blur-md shadow-xl border border-slate-100 transition-transform duration-300 ${isEditing ? 'cursor-pointer hover:scale-105 group' : ''}`}
                      onMouseEnter={() => isEditing && setIsHoveringAvatar(true)}
                      onMouseLeave={() => setIsHoveringAvatar(false)}
                      onClick={() => isEditing && fileInputRef.current.click()}
                    >
                      <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-200 border-4 border-white relative">
                        <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
                        
                        {isEditing && (
                          <div className={`absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center transition-opacity duration-200 ${isHoveringAvatar ? 'opacity-100' : 'opacity-0'}`}>
                            <svg className="w-8 h-8 text-white mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            </svg>
                            <span className="text-xs font-bold text-white uppercase tracking-wider">Update</span>
                          </div>
                        )}
                      </div>
                      <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                    </div>

                    <h3 className="mt-2 font-bold text-slate-800 text-xl text-center">{profile.name}</h3>
                    <p className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mt-2 border border-indigo-100">
                      Registered
                    </p>
                  </div>

                  {/* Right Column: Form Fields */}
                  <div className="w-full md:w-2/3 pt-10 md:pt-12 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      <div className="col-span-1 sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                        <input 
                          type="text" 
                          name="name"
                          value={profile.name} 
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          className={`w-full px-4 py-2 rounded-xl border outline-none ${isEditing ? 'input-edit-mode focus:ring-2 focus:ring-indigo-500/40' : 'input-view-mode'}`}
                        />
                      </div>

                      <div className="col-span-1 sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">University Name</label>
                        <select 
                          name="university"
                          value={profile.university}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          className={`w-full px-4 py-2 rounded-xl border outline-none ${isEditing ? 'input-edit-mode focus:ring-2 focus:ring-indigo-500/40' : 'input-view-mode'}`}
                        >
                          <option value="" disabled>Select your University</option>
                          <option value="CampusConnect University">CampusConnect University</option>
                          <option value="State Institute of Technology">State Institute of Technology</option>
                          <option value="Global Arts College">Global Arts College</option>
                          <option value="National Science Academy">National Science Academy</option>
                        </select>
                      </div>

                      <div className="col-span-1 sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Class / Major</label>
                        <input 
                          type="text" 
                          name="class"
                          value={profile.class} 
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder={isEditing ? "e.g., B.Sc Computer Science" : ""}
                          className={`w-full px-4 py-2 rounded-xl border outline-none ${isEditing ? 'input-edit-mode focus:ring-2 focus:ring-indigo-500/40' : 'input-view-mode'}`}
                        />
                      </div>

                      <div className="col-span-1">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email ID</label>
                        <div className="relative flex items-center">
                          <svg className={`w-5 h-5 text-slate-400 absolute left-0 ml-3 transition-opacity ${isEditing ? 'opacity-100' : 'opacity-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                          </svg>
                          <input 
                            type="email" 
                            name="email"
                            value={profile.email} 
                            onChange={handleInputChange}
                            disabled={!isEditing}
                            className={`w-full py-2 rounded-xl border outline-none ${isEditing ? 'input-edit-mode pl-11 px-4 focus:ring-2 focus:ring-indigo-500/40' : 'input-view-mode px-0'}`}
                          />
                        </div>
                      </div>

                      <div className="col-span-1">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
                        <div className="relative flex items-center">
                          <svg className={`w-5 h-5 text-slate-400 absolute left-0 ml-3 transition-opacity ${isEditing ? 'opacity-100' : 'opacity-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                          </svg>
                          <input 
                            type="tel" 
                            name="phone"
                            value={profile.phone} 
                            onChange={handleInputChange}
                            disabled={!isEditing}
                            placeholder={isEditing ? "e.g., +91 XXXXXXXXXX" : ""}
                            className={`w-full py-2 rounded-xl border outline-none ${isEditing ? 'input-edit-mode pl-11 px-4 focus:ring-2 focus:ring-indigo-500/40' : 'input-view-mode px-0'}`}
                          />
                        </div>
                      </div>

                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-slate-200/60 flex items-center justify-end gap-4 mt-4">
                      {!isEditing ? (
                        <button type="button" onClick={handleEditClick} className="bg-white border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-xl hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
                          </svg>
                          Edit Profile
                        </button>
                      ) : (
                        <>
                          <button type="button" onClick={handleCancelClick} className="bg-slate-100 text-slate-600 font-bold py-2 px-6 rounded-xl hover:bg-slate-200 transition-colors">
                            Cancel
                          </button>
                          <button type="submit" disabled={isSaving} className="bg-gradient-to-r from-indigo-600 to-rose-500 text-white font-bold py-2 px-8 rounded-xl hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center min-w-[160px] disabled:opacity-70 disabled:hover:translate-y-0">
                            {isSaving ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Saving...
                              </>
                            ) : "Save Changes"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Toast Notification */}
      <div className={`fixed bottom-10 right-10 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl transform transition-all duration-300 z-50 flex items-center gap-3 ${showToast ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
        <div className="w-8 h-8 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <span className="font-medium">Profile updated successfully!</span>
      </div>
      
    </div>
  );
}