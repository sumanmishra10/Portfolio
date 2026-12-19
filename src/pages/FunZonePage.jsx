import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Gamepad2, Bus, Worm, Bird, Layers, Grid3x3, Crown, Dices, CalendarDays, ArrowLeft, Play, Sparkles,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import BusDriverPlaylist from '../components/fun/BusDriverPlaylist';
import SnakeGame from '../components/fun/SnakeGame';
import FlappyBirdGame from '../components/fun/FlappyBirdGame';
import MemoryGame from '../components/fun/MemoryGame';
import TicTacToe from '../components/fun/TicTacToe';
import ChessGame from '../components/fun/ChessGame';
import LudoGame from '../components/fun/LudoGame';
import GharPatro from '../components/fun/GharPatro';

const OPTIONS = [
  {
    id: 'drive',
    title: 'Ghumna Jam Playlist',
    tag: 'Music · Travel Radio',
    desc: 'Travel playlist with Nepali and Hindi songs, 90s movie songs (1990–2010), time-based rotations and full screen mode.',
    icon: Bus,
    cta: 'Listen',
    accent: 'from-[#c24832] to-[#e09a3e]',
  },
  {
    id: 'snake',
    title: 'Snake',
    tag: 'Game · Classic',
    desc: 'Steer the snake, eat apples and grow longer without hitting the wall or your tail.',
    icon: Worm,
    cta: 'Play',
    accent: 'from-[#16a34a] to-[#84cc16]',
  },
  {
    id: 'flappy',
    title: 'Flappy Bird',
    tag: 'Game · Tap to Fly',
    desc: 'Tap to flap the bird and fly through pipes. Each pipe you pass gives one point.',
    icon: Bird,
    cta: 'Play',
    accent: 'from-[#f59e0b] to-[#f97316]',
  },
  {
    id: 'memory',
    title: 'Memory Card',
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
    id: 'chess',
    title: 'Chess',
    tag: 'Game · You vs Computer',
    desc: 'Full chess with castling, en passant and check. You play White against the computer.',
    icon: Crown,
    cta: 'Play',
    accent: 'from-[#475569] to-[#0f172a]',
  },
  {
    id: 'ludo',
    title: 'Ludo',
    tag: 'Game · You vs Computer',
    desc: 'Roll the dice, bring your tokens out on a 6, capture rivals and bring all 4 tokens home.',
    icon: Dices,
    cta: 'Play',
    accent: 'from-[#e11d48] to-[#f59e0b]',
  },
  {
    id: 'patro',
    title: 'Ghar Patro',
    tag: 'Calendar · Festivals & Holidays',
    desc: 'Hamro Patro style Nepali calendar with B.S. and A.D. dates, festivals and public holidays.',
    icon: CalendarDays,
    cta: 'Open',
    accent: 'from-[#8b5cf6] to-[#ec4899]',
  },
];

const PANELS = {
  drive: BusDriverPlaylist,
  snake: SnakeGame,
  flappy: FlappyBirdGame,
  memory: MemoryGame,
  ttt: TicTacToe,
  chess: ChessGame,
  ludo: LudoGame,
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
        intro="Take a short break. Play Snake, Flappy Bird, Memory Card, Tic Tac Toe, Chess or Ludo, open the Ghumna Jam Playlist for travel songs, or check today's Nepali and English date."
      />

      <section className="band vgrid pb-24 pt-2">
        <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
          <div className="mb-6 flex items-center gap-2 label-xs text-[color:var(--accent)]">
            <Sparkles size={13} /> Explore Fun Zone · {OPTIONS.length} options
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                  transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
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
