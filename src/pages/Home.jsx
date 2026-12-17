import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Code2, Server, Smartphone, Database, Cloud, Clock3, Layers, Globe, Send } from 'lucide-react';
import Hero from '../components/Hero';
import Counter from '../components/Counter';
import CodeCard from '../components/CodeCard';
import SiteFooter from '../components/SiteFooter';
import { Link } from '../router';
import { projects, services, experiences, education } from '../data';

const Card = ({ className = '', children, ...rest }) => (
  <article data-reveal className={`bento-card ${className}`} {...rest}>
    {children}
  </article>
);

const tools = [
  { name: 'C#', icon: '/assets/skills/csharp.svg' },
  { name: 'ASP.NET Core', icon: '/assets/skills/dotnet.svg' },
  { name: 'ASP.NET MVC', icon: '/assets/skills/dotnet.svg' },
  { name: '.NET', icon: '/assets/skills/dotnet.svg' },
  { name: 'React', icon: '/assets/skills/react.svg' },
  { name: 'JavaScript', icon: '/assets/skills/javascript.svg' },
  { name: 'TypeScript', icon: '/assets/skills/typescript.svg' },
  { name: 'Tailwind CSS', icon: '/assets/skills/tailwind.svg' },
  { name: 'Flutter', icon: '/assets/skills/flutter.svg' },
  { name: 'Dart', icon: '/assets/skills/dart.svg' },
  { name: 'Riverpod', Icon: Layers },
  { name: 'Hive', Icon: Database },
  { name: 'SQL Server', icon: '/assets/skills/sqlserver.svg' },
  { name: 'PostgreSQL', icon: '/assets/skills/postgresql.svg' },
  { name: 'T-SQL', icon: '/assets/skills/sqlserver.svg' },
  { name: 'Stored Procedures', Icon: Database },
  { name: 'REST APIs', Icon: Globe },
  { name: 'Dio', Icon: Send },
  { name: 'Docker', icon: '/assets/skills/docker.svg' },
  { name: 'Git', icon: '/assets/skills/git.svg' },
  { name: 'IIS', Icon: Server },
  { name: 'VPS', Icon: Cloud },
  { name: 'Cloudflare', icon: '/assets/skills/cloudflare.svg' },
  { name: 'Linux', icon: '/assets/skills/linux.svg' },
];

const stats = [
  { value: 3, suffix: '+', label: 'Years building' },
  { value: 5, suffix: '+', label: 'Products shipped' },
  { value: 20, suffix: '+', label: 'Technologies' },
  { value: 3, suffix: '', label: 'Teams worked with' },
];

const serviceIcons = [Code2, Server, Smartphone, Database, Cloud];

const quotes = [
  { text: 'Simple scales. Clever breaks.', by: 'Engineering motto' },
  { text: 'A prototype is a promise. Production is the proof.', by: 'On shipping' },
  { text: 'Make it work, make it right, make it fast.', by: 'Kent Beck' },
  { text: 'Programs must be written for people to read.', by: 'Harold Abelson' },
];

const QuoteCard = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((value) => (value + 1) % quotes.length), 5000);
    return () => window.clearInterval(id);
  }, []);

  const quote = quotes[index];

  return (
    <Card>
      <div className="card-head">
        <h3>Daily spark</h3>
        <span className="card-sub">auto · 5s</span>
      </div>
      <motion.div key={index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <p className="min-h-[4.5rem] text-[1.05rem] font-medium leading-snug text-ink">&ldquo;{quote.text}&rdquo;</p>
        <p className="mono mt-3 text-[0.78rem] text-[color:var(--accent)]">— {quote.by}</p>
      </motion.div>
    </Card>
  );
};

const Clock = () => {
  const [time, setTime] = useState('--:--');

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kathmandu',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const update = () => setTime(formatter.format(new Date()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="mono inline-flex items-center gap-1.5 text-[0.78rem] text-[color:var(--text-muted)]">
      <Clock3 size={13} />
      {time} local time
    </span>
  );
};

const Home = () => {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('#dash [data-reveal]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || reduced) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }

    nodes.forEach((node, index) => node.style.setProperty('--reveal-delay', `${(index % 3) * 90}ms`));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Hero />

      <div className="mx-auto max-w-[1200px] px-5 pb-10 sm:px-8">
        <div id="dash" className="grid gap-5 pb-10 sm:grid-cols-2 lg:grid-cols-3">
          {/* Experience */}
          <Card>
            <div className="card-head">
              <h3>Work Experience</h3>
              <Link to="/about" className="card-link">
                Timeline →
              </Link>
            </div>
            <ol className="space-y-4">
              {experiences.map((job) => (
                <li key={job.company} className="border-l border-[color:var(--border)] pl-4">
                  <p className="mono text-[0.7rem] text-[color:var(--accent)]">{job.period}</p>
                  <p className="mt-0.5 text-[0.95rem] font-semibold leading-snug text-ink">{job.role}</p>
                  <p className="text-[0.85rem] text-[color:var(--text-2)]">{job.company}</p>
                </li>
              ))}
            </ol>
          </Card>

          {/* Toolbox */}
          <Card className="sm:col-span-2">
            <div className="card-head">
              <h3>My Toolbox</h3>
              <span className="card-sub">the .NET full-stack stack</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {tools.map((tool, index) => (
                <motion.span
                  key={tool.name}
                  initial={{ opacity: 0, y: 14, scale: 0.92 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: index * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -4, scale: 1.04 }}
                  className="tool-tile"
                >
                  <span className="tool-ico">
                    {tool.icon ? (
                      <img src={tool.icon} alt="" width="24" height="24" loading="lazy" draggable="false" />
                    ) : (
                      <tool.Icon size={17} strokeWidth={2} />
                    )}
                  </span>
                  {tool.name}
                </motion.span>
              ))}
            </div>
          </Card>

          {/* Stats */}
          <Card>
            <div className="card-head">
              <h3>At a glance</h3>
              <span className="card-sub">by the numbers</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="g-text text-[2rem] font-extrabold leading-none tracking-[-0.03em]">
                    <Counter to={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-1.5 text-[0.82rem] text-[color:var(--text-2)]">{stat.label}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Services */}
          <Card id="services" className="sm:col-span-2">
            <div className="card-head">
              <h3>What I build</h3>
              <Link to="/contact" className="card-link">
                Let&rsquo;s talk →
              </Link>
            </div>
            <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {services.map((service, index) => {
                const Icon = serviceIcons[index % serviceIcons.length];
                return (
                  <div key={service.title} className="flex gap-3.5">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[color:var(--g-card-border)] text-[color:var(--accent)]"
                      style={{ background: 'var(--grad-soft)' }}
                    >
                      <Icon size={18} />
                    </span>
                    <div>
                      <h4 className="text-[0.98rem] font-semibold text-ink">{service.title}</h4>
                      <p className="mt-1 text-[0.87rem] leading-relaxed text-[color:var(--text-2)]">{service.body}</p>
                      <p className="mono mt-1.5 text-[0.68rem] text-[color:var(--text-muted)]">{service.tech}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Terminal */}
          <Card>
            <div className="card-head">
              <h3>Signature code</h3>
              <span className="card-sub">C# · ASP.NET Core</span>
            </div>
            <CodeCard />
          </Card>

          {/* Projects */}
          <Card className="sm:col-span-2">
            <div className="card-head">
              <h3>Recent Projects</h3>
              <Link to="/work" className="card-link">
                All projects →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {projects.slice(0, 2).map((project) => (
                <Link key={project.slug} to="/work" className="group block">
                  <div className="overflow-hidden rounded-2xl border border-[color:var(--border)]">
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <p className="mono mt-3 text-[0.68rem] text-[color:var(--accent)]">
                    {project.index} · {project.meta}
                  </p>
                  <h4 className="mt-1 flex items-center gap-1.5 text-[1rem] font-semibold text-ink">
                    {project.title}
                    <ArrowUpRight size={15} className="text-[color:var(--text-muted)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </h4>
                  <p className="mono mt-1 text-[0.7rem] text-[color:var(--text-muted)]">{project.tags.join(' · ')}</p>
                </Link>
              ))}
            </div>
          </Card>

          {/* Quote */}
          <QuoteCard />

          {/* Education */}
          <Card>
            <div className="card-head">
              <h3>Education</h3>
              <span className="card-sub">academic path</span>
            </div>
            <ul className="space-y-3.5">
              {education.map((item) => (
                <li key={item.degree}>
                  <p className="text-[0.92rem] font-semibold leading-snug text-ink">{item.degree}</p>
                  <p className="mt-0.5 text-[0.82rem] leading-relaxed text-[color:var(--text-2)]">{item.institution}</p>
                </li>
              ))}
            </ul>
          </Card>

          {/* Availability */}
          <Card className="flex flex-col">
            <div className="card-head">
              <h3>Availability</h3>
              <span className="card-sub">open now</span>
            </div>
            <p className="flex items-center gap-2 text-[1.02rem] font-semibold text-ink">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--success)] opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[color:var(--success)]" />
              </span>
              Available for freelance &amp; roles
            </p>
            <div className="mt-2">
              <Clock />
            </div>
            <p className="mt-3 text-[0.9rem] text-[color:var(--text-2)]">
              Usually replies within a day. Remote worldwide, or on-site in Kathmandu.
            </p>
            <Link to="/contact" className="btn-grad mt-6 self-start">
              Start a project
              <ArrowUpRight size={15} />
            </Link>
          </Card>
        </div>
      </div>

      <SiteFooter />
    </>
  );
};

export default Home;
