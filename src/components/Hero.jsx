import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Github, Linkedin, Facebook, Instagram } from 'lucide-react';
import { Link } from '../router';
import HeroField from './HeroField';

const EASE = [0.16, 1, 0.3, 1];

const bullets = [
  'Enterprise Banking Systems',
  'Loan Origination & Disbursement',
  'Workflow Automation & Approvals',
  'React & Flutter Applications',
  'SQL Server / PostgreSQL Performance',
];

const socials = [
  { href: 'https://github.com/sumanmishra10', icon: Github, label: 'GitHub' },
  { href: 'https://linkedin.com/in/suman-mishra-a52999369/', icon: Linkedin, label: 'LinkedIn' },
  { href: 'https://www.facebook.com/whysumann/', icon: Facebook, label: 'Facebook' },
  { href: 'https://www.instagram.com/__suman.mishra__/', icon: Instagram, label: 'Instagram' },
  { href: 'mailto:beingsuman10@gmail.com', icon: Mail, label: 'Email' },
];

const tiles = [
  { l: 'C#', icon: '/assets/skills/csharp.svg' },
  { l: 'ASP.NET Core', icon: '/assets/skills/dotnet.svg' },
  { l: 'SQL Server', icon: '/assets/skills/sqlserver.svg' },
  { l: 'PostgreSQL', icon: '/assets/skills/postgresql.svg' },
  { l: 'React', icon: '/assets/skills/react.svg' },
  { l: 'Flutter', icon: '/assets/skills/flutter.svg' },
  { l: 'JavaScript', icon: '/assets/skills/javascript.svg' },
  { l: 'TypeScript', icon: '/assets/skills/typescript.svg' },
  { l: 'Cloudflare', icon: '/assets/skills/cloudflare.svg' },
];

const ticker = [
  'Software Engineer',
  '.NET Full-Stack Developer',
  'Banking Systems',
  'Workflow Automation',
  'React & Flutter',
  'SQL Performance',
];

const techPills = [
  'C#',
  'ASP.NET Core',
  'ASP.NET MVC',
  'React',
  'Flutter',
  'SQL Server',
  'PostgreSQL',
  'REST APIs',
  'Tailwind CSS',
  'Docker',
  'Cloudflare',
  'Git',
  'IIS',
];

const makeStars = (count) => {
  let seed = 20261217;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${(rand() * 100).toFixed(2)}%`,
    top: `${(rand() * 80).toFixed(2)}%`,
    opacity: 0.3 + rand() * 0.65,
    size: rand() > 0.82 ? 2 : 1,
    delay: `${(-rand() * 4).toFixed(2)}s`,
    duration: `${(2.6 + rand() * 3).toFixed(2)}s`,
  }));
};

const stars = makeStars(46);

const SyncLine = () => {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPct(100);
      return undefined;
    }

    let value = 0;
    const timer = window.setInterval(() => {
      value += 2;
      setPct(Math.min(100, value));
      if (value >= 100) window.clearInterval(timer);
    }, 34);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="mono mt-6 text-[0.78rem] tracking-[0.04em] text-[color:var(--text-muted)] sm:text-[0.85rem]">
      <span className="text-[color:var(--accent)]">&gt;</span> PIPELINE SYNC: [{' '}
      <span className="text-ink">DEPLOYING_</span> ]{' '}
      <span className="text-ink">{String(pct).padStart(3, ' ')}</span> %
    </p>
  );
};

const Hero = () => {
  return (
    <section id="hero" className="hero-sky relative isolate overflow-hidden">
      {/* Ambient sky: gradient, glow blobs, beam, stars, field, floor glow, grain */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <span className="glow g1" />
        <span className="glow g2" />
        <span className="beam" />
        {stars.map((star) => (
          <span
            key={star.id}
            className="star"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              opacity: star.opacity,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
        <HeroField />
        <span className="floorglow" />
        <span className="hero-grain" />
        <span className="hero-vignette" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] gap-8 px-5 pb-10 pt-28 sm:px-8 sm:pt-32 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)_minmax(0,0.7fr)] xl:items-center xl:gap-6">
        {/* Left: intro */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
          className="relative z-10 max-w-[600px]"
        >
          <span className="inline-flex items-center gap-2.5 rounded-full border border-[color:var(--g-card-border)] bg-[var(--g-card)] py-2 pl-2 pr-4 backdrop-blur">
            <span
              className="grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold text-white"
              style={{ background: 'var(--grad)' }}
            >
              &gt;_
            </span>
            <span className="mono text-[0.85rem] text-[color:var(--text-2)] sm:text-[0.95rem]">
              Hi, I am <b className="font-semibold text-ink">Suman Mishra</b>
            </span>
          </span>

          <h1 className="mt-5 text-[clamp(2.05rem,3.3vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em]">
            <span className="g-text sheen-text">Software Engineer</span>
            <span className="text-ink"> &amp; </span>
            <span className="text-ink">.NET Full-Stack Developer</span>
          </h1>

          <p className="mt-5 max-w-[52ch] text-[1rem] text-[color:var(--text-2)]">
            I design and ship{' '}
            <b className="bg-[linear-gradient(transparent_62%,rgba(124,92,255,.4)_62%)] font-semibold text-ink">
              reliable banking systems
            </b>
            , workflow platforms and mobile apps — from the database to the interface.
          </p>

          <ul className="mt-5 space-y-1.5 text-[0.95rem] text-[color:var(--text-2)]">
            {bullets.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-[1px] text-[color:var(--accent)]">&#9656;</span>
                {item}
              </li>
            ))}
          </ul>

          <SyncLine />

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/work" className="btn-grad">
              View Projects
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-glass">
              Contact Me
              <Mail size={15} />
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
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
        </motion.div>

        {/* Middle: portrait photo */}
        <div className="relative order-first flex items-center justify-center self-stretch lg:order-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE }}
            className="relative flex items-center justify-center"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[86%] w-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(124,92,255,0.22),rgba(14,165,196,0.12)_52%,transparent_78%)] blur-2xl"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[2%] left-1/2 h-8 w-[68%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(40,40,110,0.3),transparent_72%)] blur-lg"
            />
            <img
              src="/assets/suman-cutout-hero.webp"
              alt="Suman Mishra with a horse"
              width="567"
              height="1008"
              fetchPriority="high"
              className="relative z-10 block h-[clamp(330px,56vh,560px)] w-auto max-w-full select-none drop-shadow-[0_10px_18px_rgba(109,75,255,0.2)] xl:h-[clamp(380px,68vh,600px)]"
            />

            <div className="gcard absolute bottom-[2%] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-full px-4 py-2.5 backdrop-blur">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--success)] opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[color:var(--success)]" />
              </span>
              <span className="flex flex-col leading-tight">
                <b className="whitespace-nowrap text-[0.8rem] font-semibold text-ink">Available for work</b>
                <i className="mono whitespace-nowrap text-[0.62rem] not-italic text-[color:var(--accent)]">
                  Contract · Remote · Full-time
                </i>
              </span>
            </div>
          </motion.div>
        </div>

        {/* Right: tech tiles */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
          className="mx-auto hidden w-full max-w-[330px] grid-cols-3 gap-3 xl:grid"
        >
          {tiles.map((tile) => (
            <div key={tile.l} className="tile">
              <img
                src={tile.icon}
                alt={`${tile.l} logo`}
                width="44"
                height="44"
                loading="lazy"
                draggable="false"
                className="relative z-10 h-11 w-11 object-contain"
              />
              <span className="relative z-10 whitespace-nowrap text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-[#4b5671]">
                {tile.l}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Tagline ticker */}
      <div className="marquee-mask relative z-10 overflow-hidden border-y border-[color:var(--border)] bg-[linear-gradient(180deg,rgba(124,92,255,0.05),rgba(255,255,255,0.75))] py-3.5">
        <div className="track track-slow mono text-[0.78rem] uppercase tracking-[0.2em] text-[color:var(--text-2)] sm:text-[0.92rem]">
          {[0, 1].map((half) => (
            <span key={half} className="inline-flex shrink-0 items-center gap-6 pr-6">
              {ticker.map((word) => (
                <span key={word} className="inline-flex items-center gap-6">
                  {word}
                  <span className="text-[color:var(--brand-2)]">◆</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Tech pills ticker */}
      <div className="marquee-mask relative z-10 overflow-hidden border-b border-[color:var(--border)] bg-[rgba(255,255,255,0.75)] py-5 backdrop-blur-sm">
        <div className="track">
          {[0, 1].map((half) => (
            <span key={half} className="inline-flex shrink-0 gap-4 pr-4">
              {techPills.map((tech) => (
                <span key={tech} className="pill">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--grad)' }} />
                  {tech}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
