import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { Menu, X, LogOut } from 'lucide-react';
import { useUserProfile } from '../hooks/useUserProfile';

export default function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { profile } = useUserProfile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 transition-all duration-300 ${scrolled ? 'shadow-md' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center z-50">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">F</span>
              </div>
              <span className="text-xl font-bold text-gray-900">FOCUSFORGED</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <a href="/#home" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">Home</a>
            <a href="/#features" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">Features</a>
            <a href="/#blog" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">Blog</a>
            <a href="/#about" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">About</a>
            <a href="/#pricing" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">Pricing</a>
            {user ? (
              <>
                <a href="/dashboard" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">Dashboard</a>
                <button 
                  onClick={handleLogout}
                  className="bg-gray-100 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-200 transition-all font-medium flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </>
            ) : (
              <>
                <a href="/login" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">Log In</a>
                <button 
                  onClick={() => navigate('/signup')}
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-all font-medium shadow-sm hover:shadow-md"
                >
                  Sign Up
                </button>
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 z-50 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-gray-900" />
            ) : (
              <Menu className="w-6 h-6 text-gray-900" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Overlay */}
        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm lg:hidden z-40"
            onClick={closeMobileMenu}
          />
        )}

        {/* Mobile Navigation Menu */}
        <div 
          className={`fixed top-16 left-0 right-0 bg-white lg:hidden z-40 transition-all duration-300 ease-in-out border-b border-gray-200 ${
            mobileMenuOpen 
              ? 'opacity-100 translate-y-0' 
              : 'opacity-0 -translate-y-4 pointer-events-none'
          }`}
        >
          <nav className="flex flex-col py-4 px-4 space-y-1 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <a 
              href="/#home" 
              className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all px-4 py-3 rounded-lg font-medium"
              onClick={closeMobileMenu}
            >
              Home
            </a>
            <a 
              href="/#features" 
              className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all px-4 py-3 rounded-lg font-medium"
              onClick={closeMobileMenu}
            >
              Features
            </a>
            <a 
              href="/#blog" 
              className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all px-4 py-3 rounded-lg font-medium"
              onClick={closeMobileMenu}
            >
              Blog
            </a>
            <a 
              href="/#about" 
              className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all px-4 py-3 rounded-lg font-medium"
              onClick={closeMobileMenu}
            >
              About
            </a>
            <a 
              href="/#pricing" 
              className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all px-4 py-3 rounded-lg font-medium"
              onClick={closeMobileMenu}
            >
              Pricing
            </a>
            {user ? (
              <>
                <a 
                  href="/dashboard" 
                  className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all px-4 py-3 rounded-lg font-medium"
                  onClick={closeMobileMenu}
                >
                  Dashboard
                </a>
                <button 
                  onClick={() => {
                    handleLogout();
                    closeMobileMenu();
                  }}
                  className="w-full bg-gray-100 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-200 transition-all font-medium flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </>
            ) : (
              <>
                <a 
                  href="/login" 
                  className="text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all px-4 py-3 rounded-lg font-medium"
                  onClick={closeMobileMenu}
                >
                  Log In
                </a>
                <div className="pt-2">
                  <button 
                    onClick={() => {
                      navigate('/signup');
                      closeMobileMenu();
                    }}
                    className="w-full bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 transition-all font-medium shadow-sm"
                  >
                    Sign Up
                  </button>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
