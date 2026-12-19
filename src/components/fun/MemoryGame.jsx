import React, { useEffect, useRef, useState } from 'react';
import { Layers, RotateCcw, Trophy } from 'lucide-react';

const TOOLS = [
  { name: 'React', src: '/assets/skills/react.svg' },
  { name: 'Docker', src: '/assets/skills/docker.svg' },
  { name: 'Git', src: '/assets/skills/git.svg' },
  { name: 'Flutter', src: '/assets/skills/flutter.svg' },
  { name: 'PostgreSQL', src: '/assets/skills/postgresql.svg' },
  { name: 'C#', src: '/assets/skills/csharp.svg' },
];

const makeDeck = () => {
  const deck = TOOLS.flatMap((tool, i) => [
    { id: `${i}-a`, tool },
    { id: `${i}-b`, tool },
  ]);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

const MemoryGame = () => {
  const [deck, setDeck] = useState(makeDeck);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const lock = useRef(false);
  const flippedRef = useRef([]);
  const timer = useRef(null);

  const won = matched.length === deck.length;

  useEffect(() => {
    if (!running || won) {
      window.clearInterval(timer.current);
      return undefined;
    }
    timer.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer.current);
  }, [running, won]);

  useEffect(() => () => window.clearInterval(timer.current), []);

  const restart = () => {
    window.clearInterval(timer.current);
    setDeck(makeDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setSeconds(0);
    setRunning(false);
    lock.current = false;
    flippedRef.current = [];
  };

  const flip = (card) => {
    if (lock.current || won) return;
    const current = flippedRef.current;
    if (current.includes(card.id) || matched.includes(card.id)) return;
    if (!running) setRunning(true);

    const next = [...current, card.id];
    flippedRef.current = next;
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((id) => deck.find((c) => c.id === id));
      if (a.tool.name === b.tool.name) {
        setMatched((m) => [...m, a.id, b.id]);
        flippedRef.current = [];
        setFlipped([]);
      } else {
        lock.current = true;
        window.setTimeout(() => {
          flippedRef.current = [];
          setFlipped([]);
          lock.current = false;
        }, 750);
      }
    }
  };

  const [best, setBest] = useState(() => {
    try {
      return Number(window.localStorage.getItem('suman-memory-best')) || 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (!won || moves <= 0) return;
    setBest((prev) => {
      const next = !prev || moves < prev ? moves : prev;
      try {
        window.localStorage.setItem('suman-memory-best', String(next));
      } catch {
        /* storage not available */
      }
      return next;
    });
  }, [won, moves]);

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <Layers size={13} /> Memory Match · Tool logos
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">Find the matching pairs</h3>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <span className="stat-pill">Moves <strong>{moves}</strong></span>
          <span className="stat-pill">Time <strong>{seconds}s</strong></span>
          {best > 0 && (
            <span className="stat-pill">
              <Trophy size={12} /> Best <strong>{best}</strong>
            </span>
          )}
          <button type="button" className="pill-btn" onClick={restart}>
            <RotateCcw size={13} /> Restart
          </button>
        </div>
      </div>

      <div className="memory-grid mt-6">
        {deck.map((card) => {
          const open = flipped.includes(card.id) || matched.includes(card.id);
          const done = matched.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(card)}
              className={`mem-card ${open ? 'open' : ''} ${done ? 'done' : ''}`}
              aria-label={open ? card.tool.name : 'Hidden card'}
            >
              <span className="mem-inner">
                <span className="mem-face mem-front">?</span>
                <span className="mem-face mem-back">
                  <img src={card.tool.src} alt={card.tool.name} draggable="false" />
                  <em>{card.tool.name}</em>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {won && (
        <p className="fun-win mt-5">
          You matched all pairs in {moves} moves and {seconds} seconds.
        </p>
      )}
    </div>
  );
};

export default MemoryGame;
