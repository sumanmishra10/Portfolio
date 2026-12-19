import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, User, Briefcase, Mail, Gamepad2, Menu, X, ArrowUpRight, Sun, Moon } from 'lucide-react';
import { Link, usePath } from '../router';

const navLinks = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'About', href: '/about', icon: User },
  { name: 'Work', href: '/work', icon: Briefcase },
  { name: 'Fun Zone', href: '/fun', icon: Gamepad2 },
  { name: 'Contact', href: '/contact', icon: Mail },
];

const Navbar = ({ theme = 'light', onToggleTheme }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const path = usePath();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 ${isScrolled ? 'nav-scrolled' : ''}`}
    >
      <div className="nav-shell">
        <Link to="/" className="flex items-center gap-2 text-[1.05rem] font-extrabold tracking-[-0.02em]">
          <span className="mono g-text text-[1.15rem] font-extrabold">{'{S}'}</span>
          <span>
            suman<span className="g-text">mishra</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = path === link.href;
            return (
              <Link key={link.name} to={link.href} className={`nav-link ${active ? 'active' : ''}`}>
                <span className="nav-ico">
                  <Icon size={12} strokeWidth={2} />
                </span>
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="grid h-9 w-9 place-items-center rounded-full border border-[color:var(--border)] bg-[var(--glass)] text-ink transition-colors hover:border-[color:var(--border-glow)]"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link to="/contact" className="btn-grad hidden !px-4 !py-2 !text-[0.82rem] sm:inline-flex">
            Let&rsquo;s Talk
            <ArrowUpRight size={14} />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-9 w-9 place-items-center rounded-full border border-[color:var(--border)] bg-[var(--glass)] text-ink md:hidden"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-2 max-w-[1320px] overflow-hidden rounded-3xl border border-[color:var(--border)] bg-white/95 p-3 shadow-[0_18px_40px_rgba(40,40,110,0.12)] backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[0.98rem] ${
                      path === link.href ? 'bg-[var(--glass-strong)] text-ink' : 'text-[color:var(--text-2)]'
                    }`}
                  >
                    <Icon size={16} />
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
