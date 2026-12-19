import React, { useEffect } from 'react';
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

function App() {
  const path = usePath();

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
      <Navbar />
      <main key={path}>{page}</main>
      <BackToTop />
      <ChatWidget />
    </div>
  );
}

export default App;
