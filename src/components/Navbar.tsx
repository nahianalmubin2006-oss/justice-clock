import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { I18N } from '../data/i18n';
import { Menu, X, Globe } from 'lucide-react';

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = I18N[lang];
  const bn = lang === 'bn';
  const links: [href: string, label: string][] = [
    ['#numbers', bn ? 'পরিসংখ্যান' : 'Numbers'],
    ['#clocks', bn ? 'মামলার ঘড়ি' : 'Case clocks'],
    ['#law', bn ? 'আইন ও বাস্তবতা' : 'Law and reality'],
    ['#tracker', t.nav_tracker],
    ['#news', bn ? 'সংবাদ' : 'News'],
    ['#about', t.nav_about],
    ['#action', t.nav_action],
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header
      id="nav"
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-paper/95 backdrop-blur-md border-b border-line shadow-xs'
          : 'bg-paper/85 backdrop-blur-xs border-b border-line/60'
      }`}
    >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-6">
          {/* Brand Logo & Wordmark */}
          <a
            href="#home"
            className="group flex items-center gap-3 font-serif font-bold text-xl text-ink-rich hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            aria-label={t.brand}
          >
            {/* Dynamic Horological Chronometer Mark */}
            <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-brand to-brand-deep p-0.5 shadow-xs group-hover:scale-105 transition-transform">
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 32 32"
                fill="none"
                stroke="#F8F5EC"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="w-full h-full"
                aria-hidden="true"
              >
                <circle cx="16" cy="16" r="13" stroke="#F8F5EC" strokeWidth="1.8" />
                <path d="M16 8v8l5 3" stroke="#F8F5EC" strokeWidth="2" />
                <circle cx="16" cy="16" r="1.8" fill="#F8F5EC" />
              </svg>
            </div>

            <div className="flex flex-col">
              <span className="tracking-tight text-lg leading-tight group-hover:text-brand transition-colors">
                {t.brand}
              </span>
              <span className="text-[10px] font-sans font-semibold tracking-widest text-mute uppercase -mt-0.5">
                Bangladesh
              </span>
            </div>
          </a>

          {/* Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-semibold text-ink"
            aria-label="Main"
          >
            {links.map(([href, label]) => (
              <a key={href} className="navlink whitespace-nowrap shrink-0" href={href}>
                {label}
              </a>
            ))}
          </nav>

          {/* Action Zone: Language Switcher */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Segmented Tactile Language Switcher */}
            <button
              onClick={onToggleLang}
              className="lang-btn !py-1.5 !px-3 text-xs font-semibold flex items-center gap-2 border border-line-strong hover:border-brand hover:text-brand transition-all bg-white shadow-2xs active:scale-95"
              aria-label="Switch language"
            >
              <Globe size={14} className="text-brand" />
              <span className="font-bold">{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              id="menuBtn"
              className="md:hidden p-2 rounded-lg border border-line text-ink hover:bg-white active:scale-95 transition-all shadow-2xs"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobileMenu"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobileMenu"
            className="md:hidden border-t border-line bg-paper px-5 py-5 flex flex-col gap-3 text-base shadow-xl animate-in slide-in-from-top-2 duration-150"
            aria-label="Mobile Navigation"
          >
            {links.map(([href, label]) => (
              <a
                key={href}
                className="py-2 text-ink-rich font-semibold hover:text-brand transition-colors"
                href={href}
                onClick={closeMobileMenu}
              >
                {label}
              </a>
            ))}
          </nav>
        )}
    </header>
  );
};
