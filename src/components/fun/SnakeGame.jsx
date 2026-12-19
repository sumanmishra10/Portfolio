import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Worm, Play, RotateCcw, Trophy, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
} from 'lucide-react';

const GRID = 20;
const CELL = 20;
const SIZE = GRID * CELL;
const BASE_STEP = 150;
const MIN_STEP = 75;

const randomFood = (snake) => {
  const free = [];
  for (let y = 0; y < GRID; y += 1) {
    for (let x = 0; x < GRID; x += 1) {
      if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
    }
  }
  return free.length ? free[Math.floor(Math.random() * free.length)] : null;
};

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

const mix = (a, b, t) => {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

const draw = (ctx, g) => {
  // board
  ctx.fillStyle = '#f6f7ff';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = 'rgba(109, 75, 255, 0.035)';
  for (let y = 0; y < GRID; y += 1) {
    for (let x = 0; x < GRID; x += 1) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
  }

  // food (apple)
  if (g.food) {
    const cx = g.food.x * CELL + CELL / 2;
    const cy = g.food.y * CELL + CELL / 2;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx, cy + 1, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(cx - 2.4, cy - 1.4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(cx + 2.5, cy - 7.5, 3.4, 1.9, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // snake
  const len = Math.max(1, g.snake.length);
  for (let i = g.snake.length - 1; i >= 0; i -= 1) {
    const seg = g.snake[i];
    const t = len === 1 ? 0 : i / (len - 1);
    const pad = i === 0 ? 1 : 1.8;
    ctx.fillStyle = mix('#6d4bff', '#0ea5c4', t);
    roundRect(ctx, seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 7 : 5);
    ctx.fill();
  }

  // snake head eyes
  if (g.snake.length) {
    const head = g.snake[0];
    const hx = head.x * CELL + CELL / 2;
    const hy = head.y * CELL + CELL / 2;
    const d = g.dir;
    const ox = d.y !== 0 ? 3.4 : 0;
    const oy = d.x !== 0 ? 3.4 : 0;
    const fx = d.x * 2.2;
    const fy = d.y * 2.2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx + fx + ox, hy + fy + oy, 2.6, 0, Math.PI * 2);
    ctx.arc(hx + fx - ox, hy + fy - oy, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b2040';
    ctx.beginPath();
    ctx.arc(hx + fx * 1.3 + ox, hy + fy * 1.3 + oy, 1.2, 0, Math.PI * 2);
    ctx.arc(hx + fx * 1.3 - ox, hy + fy * 1.3 - oy, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
};

const SnakeGame = () => {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const phaseRef = useRef('idle');
  const shownScore = useRef(0);
  const swipeRef = useRef(null);

  const [phase, setPhase] = useState('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(window.localStorage.getItem('suman-snake-best')) || 0;
    } catch {
      return 0;
    }
  });

  const game = useRef({
    snake: [{ x: 10, y: 10 }],
    dir: { x: 1, y: 0 },
    queue: [],
    food: { x: 15, y: 10 },
    step: BASE_STEP,
    acc: 0,
  });

  const setPhaseBoth = (value) => {
    phaseRef.current = value;
    setPhase(value);
  };

  const start = useCallback(() => {
    const snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    const g = game.current;
    g.snake = snake;
    g.dir = { x: 1, y: 0 };
    g.queue = [];
    g.food = randomFood(snake);
    g.step = BASE_STEP;
    g.acc = 0;
    shownScore.current = 0;
    setScore(0);
    setPhaseBoth('playing');
  }, []);

  const pushDir = useCallback((dx, dy) => {
    if (phaseRef.current !== 'playing') return;
    const g = game.current;
    const last = g.queue.length ? g.queue[g.queue.length - 1] : g.dir;
    if (dx === -last.x && dy === -last.y) return;
    if (dx === last.x && dy === last.y) return;
    if (g.queue.length < 2) g.queue.push({ x: dx, y: dy });
  }, []);

  // main loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let last = performance.now();

    const endGame = (g) => {
      setPhaseBoth('over');
      const finalScore = g.snake.length - 3;
      setScore(finalScore);
      setBest((prev) => {
        const next = Math.max(prev, finalScore);
        try {
          window.localStorage.setItem('suman-snake-best', String(next));
        } catch {
          /* storage not available */
        }
        return next;
      });
    };

    const tick = (g) => {
      if (g.queue.length) g.dir = g.queue.shift();
      const head = g.snake[0];
      const nx = head.x + g.dir.x;
      const ny = head.y + g.dir.y;

      if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) {
        endGame(g);
        return;
      }

      const eats = Boolean(g.food) && nx === g.food.x && ny === g.food.y;
      const hit = g.snake.some(
        (s, i) => s.x === nx && s.y === ny && (eats || i < g.snake.length - 1)
      );
      if (hit) {
        endGame(g);
        return;
      }

      const next = [{ x: nx, y: ny }, ...g.snake];
      if (eats) {
        const newScore = next.length - 3;
        g.food = randomFood(next);
        g.step = Math.max(MIN_STEP, BASE_STEP - newScore * 3);
        setScore(newScore);
      } else {
        next.pop();
      }
      g.snake = next;
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const g = game.current;

      if (phaseRef.current === 'playing') {
        g.acc += dt * 1000;
        while (g.acc >= g.step && phaseRef.current === 'playing') {
          g.acc -= g.step;
          tick(g);
        }
      }

      draw(ctx, g);
      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, []);

  // keyboard
  useEffect(() => {
    const onKey = (event) => {
      if (phaseRef.current !== 'playing') return;
      const key = event.key.toLowerCase();
      const map = {
        arrowup: [0, -1], w: [0, -1],
        arrowdown: [0, 1], s: [0, 1],
        arrowleft: [-1, 0], a: [-1, 0],
        arrowright: [1, 0], d: [1, 0],
      };
      const dir = map[key];
      if (dir) {
        event.preventDefault();
        pushDir(dir[0], dir[1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pushDir]);

  const onPointerDown = (event) => {
    swipeRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event) => {
    const from = swipeRef.current;
    swipeRef.current = null;
    if (!from || phaseRef.current !== 'playing') return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) pushDir(dx > 0 ? 1 : -1, 0);
    else pushDir(0, dy > 0 ? 1 : -1);
  };

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <Worm size={13} /> Snake · Classic
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">Eat apples, grow longer</h3>
          <p className="muted mt-2 max-w-md text-[13px] leading-relaxed">
            Use arrow keys, W A S D, the buttons below, or swipe on the board. Do not hit the wall or your own tail.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <span className="stat-pill">Score <strong>{score}</strong></span>
          <span className="stat-pill">
            <Trophy size={12} /> Best <strong>{best}</strong>
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="game-stage">
            <canvas
              ref={canvasRef}
              className="block h-auto w-full touch-none select-none"
              style={{ aspectRatio: '1 / 1' }}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              aria-label="Snake game"
            />

            {phase === 'idle' && (
              <div className="game-overlay">
                <div>
                  <span className="game-ico"><Worm size={26} /></span>
                  <p className="display mt-3 text-[1.5rem] text-ink">Ready to slither?</p>
                  <p className="muted mt-1 text-[12px]">Eat the red apple and grow.</p>
                  <button type="button" className="btn-grad mt-4 !px-5 !py-2.5" onClick={start}>
                    <Play size={15} /> Start game
                  </button>
                </div>
              </div>
            )}

            {phase === 'over' && (
              <div className="game-overlay">
                <div>
                  <p className="display text-[1.6rem] text-ink">Game over!</p>
                  <p className="muted mt-1 text-[13px]">
                    Your score: <strong>{score}</strong>
                  </p>
                  <button type="button" className="btn-grad mt-4 !px-5 !py-2.5" onClick={start}>
                    <RotateCcw size={15} /> Play again
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="dpad mt-4">
            <span />
            <button type="button" className="steer-btn" onClick={() => pushDir(0, -1)} aria-label="Move up">
              <ChevronUp size={18} />
            </button>
            <span />
            <button type="button" className="steer-btn" onClick={() => pushDir(-1, 0)} aria-label="Move left">
              <ChevronLeft size={18} />
            </button>
            <button type="button" className="steer-btn" onClick={() => pushDir(0, 1)} aria-label="Move down">
              <ChevronDown size={18} />
            </button>
            <button type="button" className="steer-btn" onClick={() => pushDir(1, 0)} aria-label="Move right">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-[color:var(--border)] bg-white/70 p-5">
          <p className="label-xs muted">How to play</p>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[color:var(--text-2)]">
            <li>• Steer with arrow keys or W A S D.</li>
            <li>• On a phone, swipe on the board or tap the arrow buttons.</li>
            <li>• Each apple gives 1 point and makes the snake faster.</li>
            <li>• The game ends if the snake hits a wall or its own body.</li>
          </ul>
          <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--border)] px-4 py-3 text-[12px] text-[color:var(--text-2)]">
            Tip: plan one turn early. The snake is fast when it is long.
          </div>
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;
