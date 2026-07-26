import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../App.css'; // Imports your Tailwind setup and custom animations

export default function CampusConnect() {
  // States
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  
  // Refs
  const videoRef = useRef(null);
  
  const totalSlides = 3;
  const fullTextToType = "Never get lost on your way to class again.";

  // Typewriter Effect
  useEffect(() => {
    let i = 0;
    let timeoutId;
    
    const typeWriter = () => {
      if (i <= fullTextToType.length) {
        setTypedText(fullTextToType.slice(0, i));
        i++;
        timeoutId = setTimeout(typeWriter, Math.random() * 50 + 50);
      }
    };
    
    const initialDelay = setTimeout(typeWriter, 500);
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(initialDelay);
    };
  }, []);

  // Image Slider Auto-play
  useEffect(() => {
    const sliderInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 4000);
    return () => clearInterval(sliderInterval);
  }, []);

  // Intersection Observer for Scroll Reveal
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    document.querySelectorAll('.fade-in-section').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Handlers
  const handleNextSlide = () => setCurrentSlide((prev) => (prev + 1) % totalSlides);
  const handlePrevSlide = () => setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  
  const handlePlayVideo = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsVideoPlaying(true);
    }
  };

  return (
    <div className="bg-gray-50 font-sans text-gray-800 flex flex-col min-h-screen">
      
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm fixed w-full z-50 top-0 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              {/* Added onClick to scroll to top when clicking the logo */}
              <Link to="/" onClick={() => window.scrollTo(0, 0)} className="flex items-center space-x-2 group cursor-pointer">
                <img src="src/assets/images/logo.png" alt="CampusNav Logo" className="h-10 w-auto group-hover:scale-105 transition-transform" />
                <span className="font-bold text-2xl bg-gradient-to-r from-indigo-600 to-rose-500 text-gradient">
                  CampusConnect
                </span>
              </Link>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8 items-center">
              <a href="#features" className="text-gray-700 hover:text-indigo-600 font-medium transition">Features</a>
              <a href="#about" className="text-gray-700 hover:text-indigo-600 font-medium transition">About</a>
              
              {/* Changed to React Router Link */}
              <Link to="/login" className="bg-gradient-to-r from-indigo-600 to-rose-500 text-white px-6 py-2 rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium">
                Student Login
              </Link>
            </div>

            {/* Mobile Menu Button */}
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

        {/* Mobile Menu Dropdown */}
        <div className={`${isMobileMenuOpen ? 'block' : 'hidden'} md:hidden bg-white/95 backdrop-blur-lg border-t border-gray-100 px-4 pt-2 pb-4 space-y-2 shadow-xl absolute w-full`}>
          <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition">Features</a>
          <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition">About</a>
          
          {/* Changed to React Router Link */}
          <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 bg-gradient-to-r from-indigo-600 to-rose-500 text-white rounded-lg text-center font-bold mt-4 shadow-md">
            Student Login
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header id="home" className="mt-16 bg-slate-900 flex-grow flex items-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none opacity-30">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600 blur-3xl"></div>
          <div className="absolute top-1/2 right-0 w-80 h-80 rounded-full bg-rose-600 blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col md:flex-row items-center z-10">
          <div className="md:w-1/2 text-center md:text-left pr-0 md:pr-12">
            <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-6 min-h-[120px] md:min-h-[144px]">
              <span className="cursor text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-rose-400">
                {typedText}
              </span>
            </h1>
            <p className="text-xl text-slate-300 mb-10 fade-in-section">
              The ultimate student companion for finding lecture halls, libraries, and campus resources with real-time routing.
            </p>
            <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-5 fade-in-section" style={{ transitionDelay: '100ms' }}>
              
              {/* Changed to React Router Link */}
              <Link to="/login" className="bg-gradient-to-r from-indigo-500 to-rose-500 text-white px-8 py-4 rounded-full text-lg font-bold hover:shadow-[0_0_20px_rgba(244,63,94,0.4)] hover:-translate-y-1 transition-all duration-300 text-center">
                Launch Navigator
              </Link>
              
              <a href="#features" className="bg-slate-800 text-white border border-slate-700 px-8 py-4 rounded-full text-lg font-bold hover:bg-slate-700 hover:-translate-y-1 transition-all duration-300 text-center">
                Explore Features
              </a>
            </div>
          </div>

          <div className="md:w-1/2 mt-16 md:mt-0 fade-in-section" style={{ transitionDelay: '200ms' }}>
            <div className="floating bg-slate-800/50 backdrop-blur-sm p-4 rounded-2xl border border-slate-700 shadow-2xl">
              <div className="bg-slate-900 aspect-video rounded-xl relative overflow-hidden border border-slate-600 group shadow-lg">
                
                {/* Slider Wrapper */}
                <div className="w-full h-full flex transition-transform duration-500 ease-in-out" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
                  <img src="src/assets/images/christ-university.jpg" className="w-full h-full object-cover flex-shrink-0" alt="Campus View 1" />
                  <img src="src/assets/images/nav-camp.png" className="w-full h-full object-cover flex-shrink-0" alt="Campus View 2" />
                  <img src="src/assets/images/students.jpg" className="w-full h-full object-cover flex-shrink-0" alt="Campus View 3" />
                </div>

                {/* Navigation Buttons */}
                <button onClick={handlePrevSlide} className="absolute left-3 top-1/2 -translate-y-1/2 bg-slate-900/60 hover:bg-slate-900/80 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                  </svg>
                </button>
                <button onClick={handleNextSlide} className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900/60 hover:bg-slate-900/80 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </button>

                {/* Indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
                  {[0, 1, 2].map((index) => (
                    <button 
                      key={index} 
                      onClick={() => setCurrentSlide(index)}
                      className={`w-2 h-2 rounded-full transition-all ${currentSlide === index ? 'bg-white' : 'bg-white/40'}`} 
                    />
                  ))}
                </div>

                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent pointer-events-none z-10"></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <main id="features" className="bg-gray-50 py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 fade-in-section">
            <span className="text-rose-500 font-bold tracking-wider uppercase text-sm">Why choose us</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mt-2 mb-4">Designed for the Student Experience</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Everything you need to navigate the sprawling university campus, right from your phone or laptop.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <article className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group fade-in-section" style={{ transitionDelay: '100ms' }}>
              <div className="w-16 h-16 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white text-indigo-600 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Smart Routing</h3>
              <p className="text-gray-600 leading-relaxed">Calculates the fastest walking paths between buildings, completely avoiding construction zones and steep hills.</p>
            </article>

            <article className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group fade-in-section" style={{ transitionDelay: '200ms' }}>
              <div className="w-16 h-16 bg-rose-50 group-hover:bg-rose-500 group-hover:text-white text-rose-500 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Room-Level Search</h3>
              <p className="text-gray-600 leading-relaxed">Don't just find the building; pinpoint the exact floor and lecture hall number for your next scheduled class.</p>
            </article>

            <article className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group fade-in-section" style={{ transitionDelay: '300ms' }}>
              <div className="w-16 h-16 bg-amber-50 group-hover:bg-amber-500 group-hover:text-white text-amber-500 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Mobile Optimized</h3>
              <p className="text-gray-600 leading-relaxed">Access your maps on the go. The interface scales perfectly to your smartphone so you can walk and navigate.</p>
            </article>
          </div>
        </div>
        
        {/* Demo Video Section */}
        <section id="demo-video" className="scroll-mt-16 pt-12 pb-6 bg-white border-t border-slate-100 mt-24">
          <div className="container max-w-5xl mx-auto px-6">
            <div className="text-center mb-10">
              <h2 className="text-lg md:text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">See It In Action</h2>
            </div>
            <div className="max-w-2xl mx-auto relative rounded-xl overflow-hidden shadow-2xl border border-slate-200 bg-slate-900 aspect-video group">
              
              {/* HTML5 Video API */}
              <video 
                ref={videoRef} 
                className="w-full h-full object-cover" 
                controls 
                preload="metadata" 
                poster="/logo.png"
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
              >
                <source src="src/assets/videos/campusconnect.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Custom Play Overlay */}
              {!isVideoPlaying && (
                <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center transition-opacity duration-300 pointer-events-none">
                  <button 
                    onClick={handlePlayVideo} 
                    className="w-20 h-20 bg-indigo-600/90 text-white rounded-full flex items-center justify-center shadow-lg backdrop-blur-sm group-hover:bg-indigo-600 transition-transform hover:scale-110 pointer-events-auto"
                  >
                    <svg className="w-10 h-10 ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-gray-400 py-10 mt-auto border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-5 gap-8">
          <div className="md:col-span-2">
            <span className="font-bold text-2xl text-white flex items-center gap-2 mb-3">
              <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
              </svg>
              CampusConnect
            </span>
            <p className="text-slate-400 max-w-sm">Built for students, by students. Making university life just a little bit easier to navigate, one step at a time.</p>
          </div>
          <div id="about">
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">About</h4>
            <ul className="space-y-2">
              <li><a href="#about" className="hover:text-indigo-400 transition">Our Story</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Team</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Careers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-indigo-400 transition">Campus Directory</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Accessibility Maps</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Bus Schedule</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">Support</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-indigo-400 transition">Help Center</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Report a Map Error</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition">Contact IT</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-800 text-sm flex flex-col md:flex-row justify-between items-center">
          <p>&copy; 2026 CampusConnect. All rights reserved.</p>
          <div className="mt-4 md:mt-0 space-x-6">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}