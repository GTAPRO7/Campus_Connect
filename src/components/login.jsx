import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../App.css';

export default function Login() {
  const navigate = useNavigate();

  // Navigation State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  
  // UI State
  const [isShaking, setIsShaking] = useState(false);

  // Login Form State
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({ email: '', password: '' });
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Signup Form State
  const [signupData, setSignupData] = useState({ name: '', email: '', password: '', confirm: '' });
  const [signupErrors, setSignupErrors] = useState({ name: '', email: '', password: '', confirm: '' });
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const triggerShake = () => {
    setIsShaking(false);
    setTimeout(() => setIsShaking(true), 10);
    setTimeout(() => setIsShaking(false), 510);
  };

  // --- Login Handlers ---
  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
    if (loginErrors[e.target.name]) {
      setLoginErrors({ ...loginErrors, [e.target.name]: '' });
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    let isValid = true;
    let errors = { email: '', password: '' };

    if (!emailRegex.test(loginData.email)) {
      errors.email = 'Please enter a valid email address.';
      isValid = false;
    }
    if (loginData.password.trim() === '') {
      errors.password = 'Password is required.';
      isValid = false;
    }

    setLoginErrors(errors);

    if (!isValid) {
      triggerShake();
      return;
    }

    setIsLoggingIn(true);
    
    try {
      const response = await fetch(`http://localhost:5000/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginData.email,
          password: loginData.password
        })
      });
      
      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('studentAuth', 'true');
        localStorage.setItem('token', data.token);
        localStorage.setItem('studentName', data.user.name); 
        localStorage.setItem('userRole', data.user.role); // <-- ADD THIS LINE
        
        setTimeout(() => { 
          navigate('/profile');
        }, 800);
      } else {
        setLoginErrors(prev => ({ ...prev, password: data.error || "Email or password is incorrect." }));
        triggerShake();
        setIsLoggingIn(false);
      }
    } catch (error) {
      console.error("Database connection error:", error);
      setLoginErrors(prev => ({ ...prev, password: "Connection lost to server." }));
      triggerShake();
      setIsLoggingIn(false);
    }
  };

  // --- Signup Handlers ---
  const handleSignupChange = (e) => {
    setSignupData({ ...signupData, [e.target.name]: e.target.value });
    if (signupErrors[e.target.name]) {
      setSignupErrors({ ...signupErrors, [e.target.name]: '' });
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    let isValid = true;
    let errors = { name: '', email: '', password: '', confirm: '' };

    if (signupData.name.trim() === '') {
      errors.name = 'Name is required.';
      isValid = false;
    }
    if (!emailRegex.test(signupData.email)) {
      errors.email = 'Please enter a valid email.';
      isValid = false;
    }
    if (signupData.password.length < 6) {
      errors.password = 'Must be at least 6 characters.';
      isValid = false;
    }
    if (signupData.confirm !== signupData.password || signupData.confirm === '') {
      errors.confirm = 'Passwords do not match.';
      isValid = false;
    }

    setSignupErrors(errors);

    if (!isValid) {
      triggerShake();
      return;
    }

    setIsSigningUp(true);

    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signupData.name,
          email: signupData.email,
          password: signupData.password 
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSignupSuccess(true);
        setTimeout(() => {
          alert('Account created successfully! Please log in.');
          setActiveTab('login');
          setSignupData({ name: '', email: '', password: '', confirm: '' });
          setIsSigningUp(false);
          setSignupSuccess(false);
        }, 1000);
      } else if (response.status === 409) {
        // Handle Email already exists from our SQLite db
        setSignupErrors(prev => ({ ...prev, email: 'Email is already registered.' }));
        triggerShake();
        setIsSigningUp(false);
      } else {
        alert(data.error || "Failed to create account");
        setIsSigningUp(false);
      }
    } catch (error) {
      console.error("Database connection error:", error);
      alert("Failed to connect to the database.");
      setIsSigningUp(false);
    }
  };

  // Tab Styles
  const activeTabClass = "w-1/2 py-4 text-center font-bold text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50 transition-colors focus:outline-none";
  const inactiveTabClass = "w-1/2 py-4 text-center font-bold text-gray-500 border-b-2 border-transparent hover:text-indigo-500 hover:bg-gray-50 transition-colors focus:outline-none";

  return (
    <div className="bg-gray-50 font-sans text-gray-800 flex flex-col min-h-screen relative overflow-x-hidden">
      
      {/* Background Orbs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none opacity-20">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-rose-600 blur-3xl"></div>
      </div>

      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm fixed w-full z-50 top-0 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <Link to="/" className="flex items-center space-x-2 group cursor-pointer">
                <img src="src/assets/images/logo.png" alt="CampusNav Logo" className="h-10 w-auto group-hover:scale-105 transition-transform" />
                <span className="font-bold text-2xl bg-gradient-to-r from-indigo-600 to-rose-500 text-gradient">
                  CampusConnect
                </span>
              </Link>
            </div>

            <div className="hidden md:flex space-x-8 items-center">
              <Link to="/#features" className="text-gray-700 hover:text-indigo-600 font-medium transition">Features</Link>
              <Link to="/#about" className="text-gray-700 hover:text-indigo-600 font-medium transition">About</Link>
            </div>

            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                className="text-gray-700 hover:text-indigo-600 focus:outline-none transition"
              >
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`${isMobileMenuOpen ? 'block' : 'hidden'} md:hidden bg-white/95 backdrop-blur-lg border-t border-gray-100 px-4 pt-2 pb-4 space-y-2 shadow-xl absolute w-full`}>
          <Link to="/#features" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition">Features</Link>
          <Link to="/#about" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition">About</Link>
          <button onClick={() => { setActiveTab('login'); setIsMobileMenuOpen(false); }} className="block w-full px-4 py-3 bg-gradient-to-r from-indigo-600 to-rose-500 text-white rounded-lg text-center font-bold mt-4 shadow-md">Student Login</button>
        </div>
      </nav>

      {/* Main Auth Container */}
      <main className="flex-grow flex items-center justify-center pt-24 pb-12 px-4 z-10">
        <div className={`w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative ${isShaking ? 'shake' : ''}`}>
          
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <button 
              onClick={() => setActiveTab('login')}
              className={activeTab === 'login' ? activeTabClass : inactiveTabClass}
            >
              Log In
            </button>
            <button 
              onClick={() => setActiveTab('signup')}
              className={activeTab === 'signup' ? activeTabClass : inactiveTabClass}
            >
              Sign Up
            </button>
          </div>

          <div className="relative pb-2">
            
            {/* LOGIN FORM */}
            <form onSubmit={handleLoginSubmit} className={`p-8 form-transition ${activeTab === 'login' ? 'fade-in' : 'fade-out'}`} noValidate>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
                <p className="text-sm text-gray-500 mt-1">Enter your credentials to access the navigator.</p>
              </div>

              <div className="mb-5 relative">
                <label htmlFor="loginEmail" className="block text-sm font-semibold text-gray-700 mb-1">Student Email</label>
                <input 
                  type="email" 
                  id="loginEmail" 
                  name="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className={`w-full px-4 py-3 rounded-xl border ${loginErrors.email ? 'border-rose-500 focus:ring-rose-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'} focus:ring-2 transition-all outline-none`} 
                  placeholder="student@university.edu" 
                />
                {loginErrors.email && <p className="text-rose-500 text-xs mt-1 absolute -bottom-5">{loginErrors.email}</p>}
              </div>

              <div className="mb-6 relative">
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="loginPassword" className="block text-sm font-semibold text-gray-700">Password</label>
                  <a href="#" className="text-xs text-indigo-600 hover:text-rose-500 transition-colors">Forgot password?</a>
                </div>
                <input 
                  type="password" 
                  id="loginPassword" 
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className={`w-full px-4 py-3 rounded-xl border ${loginErrors.password ? 'border-rose-500 focus:ring-rose-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'} focus:ring-2 transition-all outline-none`} 
                  placeholder="••••••••" 
                />
                {loginErrors.password && <p className="text-rose-500 text-xs mt-1 absolute -bottom-5">{loginErrors.password}</p>}
              </div>

              <button 
                type="submit" 
                disabled={isLoggingIn}
                className="w-full bg-gradient-to-r from-indigo-600 to-rose-500 text-white font-bold py-3 px-4 rounded-xl hover:shadow-[0_0_15px_rgba(79,70,229,0.4)] hover:-translate-y-0.5 transition-all duration-300 mt-4 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {isLoggingIn ? "Authenticating..." : "Sign In to CampusConnect"}
              </button>
            </form>

            {/* SIGNUP FORM */}
            <form onSubmit={handleSignupSubmit} className={`p-8 form-transition ${activeTab === 'signup' ? 'fade-in' : 'fade-out'}`} noValidate>
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
                <p className="text-sm text-gray-500 mt-1">Join the campus navigation network.</p>
              </div>

              <div className="mb-4 relative">
                <label htmlFor="signupName" className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  id="signupName"
                  name="name"
                  value={signupData.name}
                  onChange={handleSignupChange}
                  className={`w-full px-4 py-2.5 rounded-xl border ${signupErrors.name ? 'border-rose-500 focus:ring-rose-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'} focus:ring-2 transition-all outline-none`} 
                  placeholder="Name" 
                />
                {signupErrors.name && <p className="text-rose-500 text-xs mt-1 absolute -bottom-4">{signupErrors.name}</p>}
              </div>

              <div className="mb-4 relative">
                <label htmlFor="signupEmail" className="block text-sm font-semibold text-gray-700 mb-1">Student Email</label>
                <input 
                  type="email" 
                  id="signupEmail" 
                  name="email"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  className={`w-full px-4 py-2.5 rounded-xl border ${signupErrors.email ? 'border-rose-500 focus:ring-rose-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'} focus:ring-2 transition-all outline-none`} 
                  placeholder="student@university.edu" 
                />
                {signupErrors.email && <p className="text-rose-500 text-xs mt-1 absolute -bottom-4">{signupErrors.email}</p>}
              </div>

              <div className="mb-4 relative">
                <label htmlFor="signupPassword" className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                <input 
                  type="password" 
                  id="signupPassword" 
                  name="password"
                  value={signupData.password}
                  onChange={handleSignupChange}
                  className={`w-full px-4 py-2.5 rounded-xl border ${signupErrors.password ? 'border-rose-500 focus:ring-rose-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'} focus:ring-2 transition-all outline-none`} 
                  placeholder="At least 6 characters" 
                />
                {signupErrors.password && <p className="text-rose-500 text-xs mt-1 absolute -bottom-4">{signupErrors.password}</p>}
              </div>

              <div className="mb-6 relative">
                <label htmlFor="signupConfirm" className="block text-sm font-semibold text-gray-700 mb-1">Confirm Password</label>
                <input 
                  type="password" 
                  id="signupConfirm" 
                  name="confirm"
                  value={signupData.confirm}
                  onChange={handleSignupChange}
                  className={`w-full px-4 py-2.5 rounded-xl border ${signupErrors.confirm ? 'border-rose-500 focus:ring-rose-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'} focus:ring-2 transition-all outline-none`} 
                  placeholder="••••••••" 
                />
                {signupErrors.confirm && <p className="text-rose-500 text-xs mt-1 absolute -bottom-4">{signupErrors.confirm}</p>}
              </div>

              <button 
                type="submit" 
                disabled={isSigningUp}
                className={`w-full text-white font-bold py-3 px-4 rounded-xl hover:shadow-lg transition-all duration-300 mt-2 disabled:opacity-70 disabled:hover:translate-y-0 ${signupSuccess ? 'bg-green-600' : 'bg-slate-900 hover:bg-slate-800 hover:-translate-y-0.5'}`}
              >
                {isSigningUp ? "Creating Account..." : "Register Account"}
              </button>
            </form>
            
          </div>
        </div>
      </main>
    </div>
  );
}