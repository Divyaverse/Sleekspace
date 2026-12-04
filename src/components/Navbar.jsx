'use client';

import { useState, useEffect } from 'react';
import { Menu, X, ChevronDown, Sparkles } from 'lucide-react';
import { PRODUCTS_DROPDOWN } from '@/data/catalog';

export default function Navbar({ onOpenModal, onSectionScroll }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    setMobileDropdownOpen(false);
    
    // Smooth scroll to the target section
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleProductItemClick = (prod) => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
    setMobileDropdownOpen(false);
    
    // Smooth scroll to portfolio and expand category
    const target = document.getElementById('lookbook');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
    
    if (onSectionScroll) {
      onSectionScroll(prod.id || prod.label);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#142e26]/95 backdrop-blur-md shadow-lg border-b border-forest-600/30 py-3 text-[#eef5f2]'
          : 'bg-transparent py-5 text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Brand Logo & Tagline */}
        <a href="#" className="flex flex-col group cursor-pointer shrink-0">
          <span className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-white">
            SleekSpace
          </span>
          <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-oak-300 -mt-0.5 sm:-mt-1 font-sans">
            Crafting Comfort, Shaping Style
          </span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-8 font-sans text-xs font-semibold uppercase tracking-wider">
          <button
            onClick={() => handleNavClick('home')}
            className="cursor-pointer py-1 text-white hover:text-oak-300 transition-colors"
          >
            Home
          </button>
          
          {/* Products Dropdown Trigger */}
          <div
            className="relative py-1"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              className="cursor-pointer flex items-center gap-1 text-white hover:text-oak-300 transition-colors"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              Products
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Hover Mega Dropdown Card */}
            {dropdownOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[420px] bg-[#121212] border border-[#2b2b2b] rounded-2xl p-6 shadow-2xl grid grid-cols-2 gap-x-6 gap-y-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#121212] border-t border-l border-[#2b2b2b] rotate-45" />
                
                {PRODUCTS_DROPDOWN.map((prod) => (
                  <button
                    key={prod.label}
                    onClick={() => handleProductItemClick(prod)}
                    className="cursor-pointer text-left text-[11px] font-medium tracking-wide text-neutral-300 hover:text-oak-300 transition-colors flex items-center justify-between py-1.5 border-b border-neutral-800/40"
                  >
                    <span>{prod.label}</span>
                    {prod.hasBadge && (
                      <span className="bg-red-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase leading-none font-mono">
                        New
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => handleNavClick('lookbook')}
            className="cursor-pointer py-1 text-white hover:text-oak-300 transition-colors"
          >
            Catalogue
          </button>

          <button
            onClick={() => handleNavClick('about-upvc')}
            className="cursor-pointer py-1 text-white hover:text-oak-300 transition-colors"
          >
            About Us
          </button>
        </div>

        {/* CTA Button */}
        <div className="hidden lg:flex items-center">
          <button
            onClick={onOpenModal}
            className="cursor-pointer bg-forest-500 hover:bg-forest-600 border border-forest-400/30 text-white px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-md transition-all duration-300 flex items-center gap-1 hover:-translate-y-0.5 active:translate-y-0"
          >
            Contact Us <span className="font-light">↗</span>
          </button>
        </div>

        {/* Mobile Hamburger Menu */}
        <div className="lg:hidden flex items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="focus:outline-none cursor-pointer text-white w-10 h-10 -mr-2 flex items-center justify-center rounded-xl hover:bg-white/10 active:scale-95 transition-colors"
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Dropdown */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`lg:hidden absolute top-full left-0 right-0 bg-[#142e26] text-white border-b border-forest-800/80 transition-all duration-300 ease-in-out shadow-lg ${
          mobileMenuOpen
            ? 'max-h-[85dvh] opacity-100 py-6 overflow-y-auto pointer-events-auto visible'
            : 'max-h-0 opacity-0 py-0 overflow-hidden pointer-events-none invisible'
        }`}
      >
        <div className="flex flex-col items-start gap-3 px-8">
          <button
            onClick={() => handleNavClick('home')}
            className="w-full text-left py-2.5 text-sm font-semibold uppercase tracking-wider border-b border-forest-800/40"
          >
            Home
          </button>

          {/* Products Dropdown Mobile Trigger */}
          <div className="w-full border-b border-forest-800/40">
            <button
              onClick={() => setMobileDropdownOpen(!mobileDropdownOpen)}
              className="w-full flex items-center justify-between py-2.5 text-sm font-semibold uppercase tracking-wider text-left"
            >
              <span>Products</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {mobileDropdownOpen && (
              <div className="grid grid-cols-2 gap-2 pl-4 py-2 bg-forest-900/40 rounded-xl my-1 border border-forest-800/20">
                {PRODUCTS_DROPDOWN.map((prod) => (
                  <button
                    key={prod.label}
                    onClick={() => handleProductItemClick(prod)}
                    className="text-left text-xs text-neutral-300 py-2 hover:text-white flex items-center justify-between pr-2"
                  >
                    <span>{prod.label}</span>
                    {prod.hasBadge && (
                      <span className="bg-red-600 text-white text-[8px] font-bold px-1 py-0.5 rounded scale-90">
                        New
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => handleNavClick('lookbook')}
            className="w-full text-left py-2.5 text-sm font-semibold uppercase tracking-wider border-b border-forest-800/40"
          >
            Catalogue
          </button>

          <button
            onClick={() => handleNavClick('about-upvc')}
            className="w-full text-left py-2.5 text-sm font-semibold uppercase tracking-wider border-b border-forest-800/40"
          >
            About Us
          </button>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenModal();
            }}
            className="w-full bg-forest-500 hover:bg-forest-600 text-white py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider mt-4 shadow-md text-center flex items-center justify-center gap-1.5"
          >
            Contact Us ↗
          </button>
        </div>
      </div>
    </nav>
  );
}
