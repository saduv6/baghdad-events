import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileOpen(false);
  };

  // Secret admin access: Type "admin" key sequence
  const [keyBuffer, setKeyBuffer] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const newBuffer = (keyBuffer + e.key.toLowerCase()).slice(-5);
      setKeyBuffer(newBuffer);
      if (newBuffer === 'admin') {
        window.location.href = '/admin';
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keyBuffer]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-black/90 backdrop-blur-md border-b border-green-500/20 shadow-lg shadow-green-500/5'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/uploads/logo-bd.png"
              alt="Baghdad Events"
              className="h-10 w-10 rounded-lg object-contain ring-2 ring-green-500/50 group-hover:ring-green-400 transition-all"
              onError={(e) => { (e.target as HTMLImageElement).src = '/logo.jpg'; }}
            />
            <span className="text-lg font-bold text-green-400 neon-glow hidden sm:block">
              Baghdad Events
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollToSection('home')}
              className="text-gray-300 hover:text-green-400 transition-colors text-sm font-medium uppercase tracking-wider cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('event')}
              className="text-gray-300 hover:text-green-400 transition-colors text-sm font-medium uppercase tracking-wider cursor-pointer"
            >
              Event
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="text-gray-300 hover:text-green-400 transition-colors text-sm font-medium uppercase tracking-wider cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-green-400 hover:bg-green-500/10 rounded-lg transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-black/95 border-t border-green-500/20 animate-fade-in">
          <div className="px-4 py-4 space-y-3">
            <button
              onClick={() => scrollToSection('home')}
              className="block w-full text-left text-gray-300 hover:text-green-400 transition-colors py-2 text-sm font-medium uppercase"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('event')}
              className="block w-full text-left text-gray-300 hover:text-green-400 transition-colors py-2 text-sm font-medium uppercase"
            >
              Event
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="block w-full text-left text-gray-300 hover:text-green-400 transition-colors py-2 text-sm font-medium uppercase"
            >
              Contact
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
