import React, { useCallback, useEffect, useState } from 'react';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import ChatWidget from './components/ChatWidget';
import CustomCursor from './components/CustomCursor';
import SiteBackground from './components/SiteBackground';
import FloatingLogos from './components/FloatingLogos';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import WorkPage from './pages/WorkPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FunZonePage from './pages/FunZonePage';
import { usePath } from './router';

const titles = {
  '/': 'Suman Mishra — Software Engineer, .NET Full-Stack',
  '/work': 'Work — Suman Mishra',
  '/about': 'About — Suman Mishra',
  '/contact': 'Contact — Suman Mishra',
  '/fun': 'Fun Zone — Suman Mishra',
};

const THEME_KEY = 'suman-theme';

const readTheme = () => {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch { /* storage blocked */ }
  return 'light';
};

function App() {
  const path = usePath();
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    document.title = titles[path] || titles['/'];
  }, [path]);

  let page = <Home />;
  if (path === '/work') page = <WorkPage />;
  else if (path === '/about') page = <AboutPage />;
  else if (path === '/contact') page = <ContactPage />;
  else if (path === '/fun') page = <FunZonePage />;

  return (
    <div className="relative min-h-screen">
      <div className="intro-veil" aria-hidden="true" />
      <SiteBackground />
      <FloatingLogos />
      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      <CustomCursor />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main key={path}>{page}</main>
      <BackToTop />
      <ChatWidget />
    </div>
  );
}

export default App;
