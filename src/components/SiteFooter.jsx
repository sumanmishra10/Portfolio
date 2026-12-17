import React from 'react';
import { Github, Linkedin, Facebook, Instagram, Mail } from 'lucide-react';
import { Link } from '../router';

const footerCols = [
  {
    title: 'Explore',
    links: [
      { name: 'Home', href: '/' },
      { name: 'About', href: '/about' },
      { name: 'Work', href: '/work' },
      { name: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { name: 'Web Applications', href: '/#services' },
      { name: 'Backend & APIs', href: '/#services' },
      { name: 'Mobile Apps', href: '/#services' },
      { name: 'Databases', href: '/#services' },
    ],
  },
  {
    title: 'Elsewhere',
    links: [
      { name: 'GitHub', href: 'https://github.com/sumanmishra10', external: true },
      { name: 'LinkedIn', href: 'https://linkedin.com/in/suman-mishra-a52999369/', external: true },
      { name: 'Download CV', href: '/assets/Suman_Resume.pdf', external: true },
      { name: 'Email me', href: 'mailto:beingsuman10@gmail.com', external: true },
    ],
  },
];

const socials = [
  { href: 'https://github.com/sumanmishra10', icon: Github, label: 'GitHub' },
  { href: 'https://linkedin.com/in/suman-mishra-a52999369/', icon: Linkedin, label: 'LinkedIn' },
  { href: 'https://www.facebook.com/whysumann/', icon: Facebook, label: 'Facebook' },
  { href: 'https://www.instagram.com/__suman.mishra__/', icon: Instagram, label: 'Instagram' },
  { href: 'mailto:beingsuman10@gmail.com', icon: Mail, label: 'Email' },
];

const SiteFooter = () => {
  return (
    <footer className="relative mt-16 border-t border-[color:var(--border)] bg-[linear-gradient(to_bottom,transparent,#eef1fb)]">
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px opacity-60" style={{ background: 'var(--grad)' }} />

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid gap-10 py-12 md:grid-cols-[1.3fr_2fr]">
          <div>
            <p className="flex items-center gap-2 text-[1.3rem] font-extrabold tracking-[-0.02em]">
              <span className="mono g-text font-extrabold">{'{S}'}</span>
              suman<span className="g-text">mishra</span>
            </p>
            <p className="mt-3 max-w-xs text-[0.92rem] text-[color:var(--text-2)]">
              Software Engineer · .NET Full-Stack Developer. Building reliable banking systems, workflow platforms
              and mobile apps from Kathmandu, Nepal.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {socials.map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  aria-label={label}
                  title={label}
                  className="gcard grid h-10 w-10 place-items-center rounded-[13px] text-[color:var(--text-2)] transition-all duration-300 hover:-translate-y-1 hover:text-ink hover:border-[color:var(--border-glow)] hover:shadow-[0_10px_24px_rgba(109,75,255,.2)]"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {footerCols.map((col) => (
              <div key={col.title}>
                <p className="mb-3 text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-[color:var(--text-muted)]">
                  {col.title}
                </p>
                {col.links.map((link) =>
                  link.external ? (
                    <a
                      key={link.name}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="block py-1 text-[0.92rem] text-[color:var(--text-2)] transition-colors hover:text-ink"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      key={link.name}
                      to={link.href}
                      className="block py-1 text-[0.92rem] text-[color:var(--text-2)] transition-colors hover:text-ink"
                    >
                      {link.name}
                    </Link>
                  ),
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mono flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--border)] py-6 text-[0.75rem] text-[color:var(--text-muted)]">
          <span>© {new Date().getFullYear()} Suman Mishra — All rights reserved</span>
          <span>Built with React &amp; Vite — Portfolio 2026</span>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
