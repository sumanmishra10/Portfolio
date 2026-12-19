import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bus, Play, RotateCcw, Moon, Sun, Music2, Square, ChevronLeft, ChevronRight, Trophy,
} from 'lucide-react';

const W = 400;
const H = 620;
const ROAD_X = 52;
const ROAD_W = W - ROAD_X * 2;
const LANES = 3;
const LANE_W = ROAD_W / LANES;
const laneX = (i) => ROAD_X + LANE_W * (i + 0.5);

const BUS_W = 58;
const BUS_H = 104;
const BUS_Y = H - BUS_H - 34;
const MAX_DT = 0.033;

const SONGS = [
  { id: 'np', label: 'Nepali travel', list: 'PLscFRufiHwjeHGqOzpSz5jXRagi1I4eYS' },
  { id: 'hi', label: 'Hindi road trip', list: 'PLcVfz1-_0rj-7o8K2LwOCTT9RP3f-Q53L' },
];

const CAR_COLORS = ['#f97316', '#22c55e', '#ef4444', '#eab308', '#38bdf8', '#f472b6', '#a78bfa'];

const roundRect = (ctx, x, y, w, h, r) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

const drawVehicle = (ctx, o, night) => {
  const { x, y, w, h, color, truck } = o;
  const left = x - w / 2;

  // shadow
  ctx.fillStyle = night ? 'rgba(0,0,0,0.35)' : 'rgba(15,23,42,0.18)';
  roundRect(ctx, left + 3, y + 5, w, h, 12);
  ctx.fill();

  // body
  ctx.fillStyle = color;
  roundRect(ctx, left, y, w, h, 12);
  ctx.fill();

  // roof and glass
  ctx.fillStyle = 'rgba(15,23,42,0.55)';
  roundRect(ctx, left + 8, y + 12, w - 16, truck ? 30 : 24, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, left + 8, y + h * 0.42, w - 16, h * (truck ? 0.42 : 0.3), 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(15,23,42,0.45)';
  roundRect(ctx, left + 10, y + h - 30, w - 20, 14, 5);
  ctx.fill();

  // headlights
  ctx.fillStyle = night ? '#fef08a' : '#fff7cc';
  roundRect(ctx, left + 6, y + 2, 9, 5, 2);
  ctx.fill();
  roundRect(ctx, left + w - 15, y + 2, 9, 5, 2);
  ctx.fill();

  // tail lights
  ctx.fillStyle = '#ef4444';
  roundRect(ctx, left + 6, y + h - 7, 9, 4, 2);
  ctx.fill();
  roundRect(ctx, left + w - 15, y + h - 7, 9, 4, 2);
  ctx.fill();
};

const drawBus = (ctx, x) => {
  const left = x - BUS_W / 2;

  // shadow
  ctx.fillStyle = 'rgba(15,23,42,0.22)';
  roundRect(ctx, left + 4, BUS_Y + 6, BUS_W, BUS_H, 13);
  ctx.fill();

  // body
  const body = ctx.createLinearGradient(left, 0, left + BUS_W, 0);
  body.addColorStop(0, '#5b4fe0');
  body.addColorStop(0.5, '#7f6bff');
  body.addColorStop(1, '#4f8ef7');
  ctx.fillStyle = body;
  roundRect(ctx, left, BUS_Y, BUS_W, BUS_H, 13);
  ctx.fill();

  // roof panel
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  roundRect(ctx, left + 9, BUS_Y + 40, BUS_W - 18, BUS_H - 62, 8);
  ctx.fill();

  // AC unit
  ctx.fillStyle = 'rgba(124,92,255,0.35)';
  roundRect(ctx, left + 17, BUS_Y + 52, BUS_W - 34, 16, 5);
  ctx.fill();

  // windshield
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, left + 7, BUS_Y + 9, BUS_W - 14, 24, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, left + 11, BUS_Y + 12, 10, 18, 4);
  ctx.fill();

  // rear window
  ctx.fillStyle = '#111827';
  roundRect(ctx, left + 8, BUS_Y + BUS_H - 22, BUS_W - 16, 13, 5);
  ctx.fill();

  // side mirrors
  ctx.fillStyle = '#1f2937';
  roundRect(ctx, left - 4, BUS_Y + 14, 6, 12, 3);
  ctx.fill();
  roundRect(ctx, left + BUS_W - 2, BUS_Y + 14, 6, 12, 3);
  ctx.fill();

  // headlights
  ctx.fillStyle = '#fde68a';
  roundRect(ctx, left + 5, BUS_Y + 2, 11, 6, 3);
  ctx.fill();
  roundRect(ctx, left + BUS_W - 16, BUS_Y + 2, 11, 6, 3);
  ctx.fill();

  // tail lights
  ctx.fillStyle = '#f87171';
  roundRect(ctx, left + 5, BUS_Y + BUS_H - 8, 11, 5, 2);
  ctx.fill();
  roundRect(ctx, left + BUS_W - 16, BUS_Y + BUS_H - 8, 11, 5, 2);
  ctx.fill();

  // wheels
  ctx.fillStyle = '#111827';
  roundRect(ctx, left - 4, BUS_Y + 18, 6, 18, 3);
  ctx.fill();
  roundRect(ctx, left + BUS_W - 2, BUS_Y + 18, 6, 18, 3);
  ctx.fill();
  roundRect(ctx, left - 4, BUS_Y + BUS_H - 38, 6, 18, 3);
  ctx.fill();
  roundRect(ctx, left + BUS_W - 2, BUS_Y + BUS_H - 38, 6, 18, 3);
  ctx.fill();
};

const drawScene = (ctx, g) => {
  const night = !g.day;

  // side ground
  ctx.fillStyle = night ? '#0a1024' : '#e7ecff';
  ctx.fillRect(0, 0, W, H);

  // side decor: trees by day, street lamps at night
  const spacing = 104;
  for (let i = 0; i < 8; i += 1) {
    const y = ((i * spacing + g.side) % (H + spacing)) - spacing;
    for (const side of [0, 1]) {
      const cx = side === 0 ? 26 : W - 26;
      if (night) {
        ctx.fillStyle = 'rgba(255,236,170,0.16)';
        ctx.beginPath();
        ctx.arc(cx, y + 10, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(cx, y + 10, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(cx - 2, y + 14, 4, 30);
      } else {
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(cx - 3, y + 20, 6, 22);
        ctx.fillStyle = i % 2 === 0 ? '#7dd3a4' : '#5fc48f';
        ctx.beginPath();
        ctx.arc(cx, y + 12, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(cx - 5, y + 7, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // road
  ctx.fillStyle = night ? '#1a2238' : '#5b6478';
  ctx.fillRect(ROAD_X, 0, ROAD_W, H);

  // road edges
  ctx.fillStyle = night ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.6)';
  ctx.fillRect(ROAD_X, 0, 4, H);
  ctx.fillRect(ROAD_X + ROAD_W - 4, 0, 4, H);

  // lane dashes
  ctx.fillStyle = night ? 'rgba(253,230,138,0.8)' : 'rgba(255,255,255,0.9)';
  for (let y = -66 + g.road; y < H + 66; y += 66) {
    for (let l = 1; l < LANES; l += 1) {
      const x = ROAD_X + LANE_W * l;
      roundRect(ctx, x - 3, y, 6, 36, 3);
      ctx.fill();
    }
  }
};

const BusDriveGame = () => {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const [phase, setPhase] = useState('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(window.localStorage.getItem('suman-bus-best')) || 0;
    } catch {
      return 0;
    }
  });
  const [day, setDay] = useState(true);
  const [song, setSong] = useState(null);

  const phaseRef = useRef('idle');
  const shownScore = useRef(0);

  const game = useRef({
    lane: 1,
    x: laneX(1),
    speed: 260,
    dist: 0,
    road: 0,
    side: 0,
    spawnIn: 0.75,
    obstacles: [],
    lastLane: 1,
    day: true,
    frame: 0,
  });

  useEffect(() => {
    game.current.day = day;
  }, [day]);

  const setPhaseBoth = (value) => {
    phaseRef.current = value;
    setPhase(value);
  };

  const start = useCallback(() => {
    const g = game.current;
    g.lane = 1;
    g.x = laneX(1);
    g.speed = 260;
    g.dist = 0;
    g.road = 0;
    g.side = 0;
    g.spawnIn = 0.75;
    g.obstacles = [];
    g.lastLane = 1;
    shownScore.current = 0;
    setScore(0);
    setPhaseBoth('playing');
  }, []);

  const steer = useCallback((dir) => {
    if (phaseRef.current !== 'playing') return;
    const g = game.current;
    g.lane = Math.max(0, Math.min(LANES - 1, g.lane + dir));
  }, []);

  // main canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, MAX_DT);
      last = now;
      const g = game.current;
      g.frame += 1;

      if (phaseRef.current === 'playing') {
        g.speed = 260 + Math.min(330, g.dist * 0.011);
        g.dist += g.speed * dt;
        g.road = (g.road + g.speed * dt) % 66;
        g.side = (g.side + g.speed * dt) % 104;
        g.x += (laneX(g.lane) - g.x) * Math.min(1, dt * 14);

        g.spawnIn -= dt;
        if (g.spawnIn <= 0) {
          let lane = Math.floor(Math.random() * LANES);
          if (lane === g.lastLane) lane = (lane + 1 + Math.floor(Math.random() * (LANES - 1))) % LANES;
          g.lastLane = lane;
          const truck = Math.random() < 0.28;
          g.obstacles.push({
            lane,
            x: laneX(lane),
            y: -150 - Math.random() * 40,
            w: truck ? 62 : 54,
            h: truck ? 124 : 92,
            truck,
            color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
          });
          g.spawnIn = Math.max(0.42, 0.95 - g.dist * 0.00002) * (0.8 + Math.random() * 0.5);
        }

        const relSpeed = g.speed * 0.62;
        for (const o of g.obstacles) o.y += relSpeed * dt;
        g.obstacles = g.obstacles.filter((o) => o.y < H + 150);

        const px = g.x - BUS_W / 2 + 7;
        const py = BUS_Y + 7;
        const pw = BUS_W - 14;
        const ph = BUS_H - 14;
        for (const o of g.obstacles) {
          const ox = o.x - o.w / 2 + 6;
          const oy = o.y + 6;
          const ow = o.w - 12;
          const oh = o.h - 12;
          if (px < ox + ow && px + pw > ox && py < oy + oh && py + ph > oy) {
            const finalScore = Math.floor(g.dist / 10);
            setPhaseBoth('over');
            setScore(finalScore);
            setBest((prev) => {
              const next = Math.max(prev, finalScore);
              try {
                window.localStorage.setItem('suman-bus-best', String(next));
              } catch {
                /* storage not available */
              }
              return next;
            });
            break;
          }
        }

        const shown = Math.floor(g.dist / 10);
        if (shown !== shownScore.current) {
          shownScore.current = shown;
          setScore(shown);
        }
      }

      // draw
      const night = !g.day;
      drawScene(ctx, g);
      for (const o of g.obstacles) drawVehicle(ctx, o, night);

      // bus headlights at night
      if (night) {
        const beam = ctx.createLinearGradient(0, BUS_Y, 0, BUS_Y - 300);
        beam.addColorStop(0, 'rgba(255,240,180,0.34)');
        beam.addColorStop(1, 'rgba(255,240,180,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(g.x - BUS_W / 2 + 4, BUS_Y + 4);
        ctx.lineTo(g.x - 96, BUS_Y - 300);
        ctx.lineTo(g.x + 96, BUS_Y - 300);
        ctx.lineTo(g.x + BUS_W / 2 - 4, BUS_Y + 4);
        ctx.closePath();
        ctx.fill();
      }

      drawBus(ctx, g.x);

      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, []);

  // keyboard controls
  useEffect(() => {
    const onKey = (event) => {
      if (phaseRef.current !== 'playing') return;
      const key = event.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') {
        event.preventDefault();
        steer(-1);
      } else if (key === 'arrowright' || key === 'd') {
        event.preventDefault();
        steer(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [steer]);

  const onPointerSteer = (event) => {
    if (phaseRef.current !== 'playing') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    const lane = ratio < 1 / 3 ? 0 : ratio < 2 / 3 ? 1 : 2;
    game.current.lane = lane;
  };

  const activeSong = SONGS.find((s) => s.id === song);

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <Bus size={13} /> Bus Drive · Day &amp; Night
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">Long drive through Nepal</h3>
          <p className="muted mt-2 max-w-md text-[13px] leading-relaxed">
            Steer the bus, dodge traffic and enjoy travel songs. Use arrow keys or A / D, or tap left and right on the road.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <span className="stat-pill">Score <strong>{score}m</strong></span>
          <span className="stat-pill">
            <Trophy size={12} /> Best <strong>{best}m</strong>
          </span>
          <button type="button" className="pill-btn" onClick={() => setDay((d) => !d)}>
            {day ? <Moon size={13} /> : <Sun size={13} />}
            {day ? 'Night mode' : 'Day mode'}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="relative overflow-hidden rounded-[22px] border border-[color:var(--g-card-border)] shadow-[0_18px_40px_rgba(40,40,110,0.14)]">
            <canvas
              ref={canvasRef}
              className="block h-auto w-full touch-none select-none"
              style={{ aspectRatio: `${W} / ${H}` }}
              onPointerDown={onPointerSteer}
              onPointerMove={(e) => {
                if (e.buttons > 0) onPointerSteer(e);
              }}
              aria-label="Bus driving game"
            />

            {/* live score */}
            {(phase === 'playing' || phase === 'over') && (
              <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-ink shadow-sm backdrop-blur">
                {score}m
              </div>
            )}

            {/* idle overlay */}
            {phase === 'idle' && (
              <div className="absolute inset-0 grid place-items-center bg-white/55 p-4 backdrop-blur-[2px]">
                <div className="text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--grad)] text-white shadow-lg mx-auto">
                    <Bus size={26} />
                  </span>
                  <p className="display mt-3 text-[1.5rem] text-ink">Ready to drive?</p>
                  <p className="muted mt-1 text-[12px]">Pick a song below, then press start.</p>
                  <button type="button" className="btn-grad mt-4 !px-5 !py-2.5" onClick={start}>
                    <Play size={15} /> Start drive
                  </button>
                </div>
              </div>
            )}

            {/* game over overlay */}
            {phase === 'over' && (
              <div className="absolute inset-0 grid place-items-center bg-white/75 p-4 backdrop-blur-[2px]">
                <div className="text-center">
                  <p className="display text-[1.6rem] text-ink">Bus stopped!</p>
                  <p className="muted mt-1 text-[13px]">
                    Your score: <strong>{score}m</strong>
                  </p>
                  <button type="button" className="btn-grad mt-4 !px-5 !py-2.5" onClick={start}>
                    <RotateCcw size={15} /> Drive again
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              className="steer-btn"
              onPointerDown={() => steer(-1)}
              aria-label="Move bus left"
            >
              <ChevronLeft size={20} />
            </button>
            <p className="muted text-center text-[11px]">Hold to steer. Tap the road to jump a lane.</p>
            <button
              type="button"
              className="steer-btn"
              onPointerDown={() => steer(1)}
              aria-label="Move bus right"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* music panel */}
        <div className="rounded-3xl border border-[color:var(--border)] bg-white/70 p-5">
          <p className="label-xs muted flex items-center gap-2">
            <Music2 size={13} /> Travel songs
          </p>
          <h4 className="mt-2 text-[1.05rem] font-bold tracking-[-0.01em]">Nepali &amp; Hindi travel songs</h4>
          <p className="muted mt-1 text-[12px] leading-relaxed">
            Songs play from YouTube. Press a playlist to start it while you drive.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {SONGS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pill-btn ${song === item.id ? 'on' : ''}`}
                onClick={() => setSong(song === item.id ? null : item.id)}
              >
                {song === item.id ? <Square size={12} /> : <Play size={13} />}
                {item.label}
              </button>
            ))}
          </div>

          {activeSong && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-[color:var(--border)] bg-white">
              <iframe
                key={activeSong.id}
                title={`${activeSong.label} playlist`}
                src={`https://www.youtube-nocookie.com/embed/videoseries?list=${activeSong.list}&autoplay=1&rel=0`}
                className="block h-[150px] w-full"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
              <div className="flex items-center justify-between gap-2 border-t border-[color:var(--border)] px-3 py-2 text-[11px] text-[color:var(--text-2)]">
                <span>Now playing: {activeSong.label}</span>
                <a
                  href={`https://www.youtube.com/playlist?list=${activeSong.list}`}
                  target="_blank"
                  rel="noreferrer"
                  className="ulink"
                >
                  Open on YouTube
                </a>
              </div>
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--border)] px-4 py-3 text-[12px] text-[color:var(--text-2)]">
            Tip: switch between day and night anytime. The bus headlights and street lamps turn on at night.
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusDriveGame;
