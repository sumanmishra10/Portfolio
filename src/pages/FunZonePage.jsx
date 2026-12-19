import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Gamepad2, Bus, Layers, Grid3x3, CalendarDays, ArrowLeft, Play, Sparkles,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import BusDriveGame from '../components/fun/BusDriveGame';
import MemoryGame from '../components/fun/MemoryGame';
import TicTacToe from '../components/fun/TicTacToe';
import GharPatro from '../components/fun/GharPatro';

const OPTIONS = [
  {
    id: 'drive',
    title: 'Bus Drive',
    tag: 'Game · Day & Night',
    desc: 'Drive a bus on a highway, dodge traffic and play Nepali or Hindi travel songs.',
    icon: Bus,
    cta: 'Play',
    accent: 'from-[#6d5efc] to-[#4f8ef7]',
  },
  {
    id: 'memory',
    title: 'Memory Match',
    tag: 'Game · Brain',
    desc: 'Flip cards and match pairs of tool logos in as few moves as you can.',
    icon: Layers,
    cta: 'Play',
    accent: 'from-[#22b8a6] to-[#4f8ef7]',
  },
  {
    id: 'ttt',
    title: 'Tic Tac Toe',
    tag: 'Game · You vs Computer',
    desc: 'Classic X and O. You play X against a computer opponent that blocks your moves.',
    icon: Grid3x3,
    cta: 'Play',
    accent: 'from-[#f59e0b] to-[#ef4444]',
  },
  {
    id: 'patro',
    title: 'Ghar Patro',
    tag: 'Calendar · Nepali & English',
    desc: 'Check the Nepali Bikram Sambat and English A.D. calendar for any month.',
    icon: CalendarDays,
    cta: 'Open',
    accent: 'from-[#8b5cf6] to-[#ec4899]',
  },
];

const PANELS = {
  drive: BusDriveGame,
  memory: MemoryGame,
  ttt: TicTacToe,
  patro: GharPatro,
};

const FunZonePage = () => {
  const [active, setActive] = useState(() => {
    const tool = new URLSearchParams(window.location.search).get('tool');
    return PANELS[tool] ? tool : null;
  });
  const panelRef = useRef(null);
  const ActivePanel = active ? PANELS[active] : null;
  const activeOption = OPTIONS.find((o) => o.id === active);

  const open = (id) => {
    setActive(id);
    window.setTimeout(() => {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <>
      <PageHeader
        label="Explore"
        title="Fun Zone"
        intro="Take a short break. Play a game, drive a bus across Nepal with travel songs, or check today's Nepali and English date."
      />

      <section className="band vgrid pb-24 pt-2">
        <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
          <div className="mb-6 flex items-center gap-2 label-xs text-[color:var(--accent)]">
            <Sparkles size={13} /> Explore Fun Zone · {OPTIONS.length} options
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {OPTIONS.map((item, index) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -5 }}
                  onClick={() => open(item.id)}
                  className={`fun-card group text-left ${isActive ? 'active' : ''}`}
                >
                  <span className={`fun-ico bg-gradient-to-br ${item.accent}`}>
                    <Icon size={20} />
                  </span>
                  <span className="fun-tag">{item.tag}</span>
                  <span className="fun-title">{item.title}</span>
                  <span className="fun-desc">{item.desc}</span>
                  <span className="fun-cta">
                    <Play size={12} /> {item.cta}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {active && (
            <div ref={panelRef} className="mt-10 scroll-mt-28">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <button type="button" className="pill-btn" onClick={() => setActive(null)}>
                  <ArrowLeft size={13} /> All Fun Zone options
                </button>
                <span className="label-xs muted inline-flex items-center gap-2">
                  <Gamepad2 size={13} /> {activeOption?.tag}
                </span>
              </div>
              <ActivePanel key={active} />
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default FunZonePage;
