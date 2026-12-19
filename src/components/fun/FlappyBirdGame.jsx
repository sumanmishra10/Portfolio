import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bird, Play, RotateCcw, Trophy } from 'lucide-react';

const W = 400;
const H = 560;
const GROUND = 78;
const BIRD_X = 116;
const BIRD_R = 15;
const GRAVITY = 1450;
const FLAP_V = -440;
const MAX_FALL = 620;
const PIPE_W = 64;
const PIPE_GAP_X = 218;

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

const drawPipe = (ctx, x, gapY, gap) => {
  const topH = gapY - gap / 2;
  const bottomY = gapY + gap / 2;
  const grad = ctx.createLinearGradient(x, 0, x + PIPE_W, 0);
  grad.addColorStop(0, '#34d399');
  grad.addColorStop(0.45, '#10b981');
  grad.addColorStop(1, '#059669');
  ctx.fillStyle = grad;

  // top pipe
  roundRect(ctx, x, -14, PIPE_W, topH + 14, 8);
  ctx.fill();
  roundRect(ctx, x - 6, topH - 26, PIPE_W + 12, 26, 8);
  ctx.fill();

  // bottom pipe
  roundRect(ctx, x, bottomY, PIPE_W, H - GROUND - bottomY + 14, 8);
  ctx.fill();
  roundRect(ctx, x - 6, bottomY, PIPE_W + 12, 26, 8);
  ctx.fill();

  // highlights
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x + 9, 0, 8, Math.max(0, topH - 26));
  ctx.fillRect(x + 9, bottomY + 26, 8, Math.max(0, H - GROUND - bottomY - 26));
};

const draw = (ctx, g) => {
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#dfe7ff');
  sky.addColorStop(0.55, '#f2f5ff');
  sky.addColorStop(1, '#fdfdff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 128 + 40 - g.cloud) % (W + 160)) - 60;
    const cy = 56 + (i % 3) * 52;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy + 6, 26, 0, Math.PI * 2);
    ctx.arc(cx + 52, cy, 19, 0, Math.PI * 2);
    ctx.fill();
  }

  // far hills
  ctx.fillStyle = '#dbe2ff';
  ctx.beginPath();
  ctx.moveTo(0, H - GROUND);
  for (let x = 0; x <= W; x += 20) {
    const y = H - GROUND - 50 - Math.sin((x + g.hill) / 70) * 24 - Math.cos((x + g.hill) / 33) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H - GROUND);
  ctx.closePath();
  ctx.fill();

  // pipes
  for (const p of g.pipes) drawPipe(ctx, p.x, p.gapY, p.gap);

  // ground
  ctx.fillStyle = '#c7d2fe';
  ctx.fillRect(0, H - GROUND, W, 8);
  const soil = ctx.createLinearGradient(0, H - GROUND + 8, 0, H);
  soil.addColorStop(0, '#e6e2ff');
  soil.addColorStop(1, '#d8d2fb');
  ctx.fillStyle = soil;
  ctx.fillRect(0, H - GROUND + 8, W, GROUND);
  ctx.fillStyle = 'rgba(109, 75, 255, 0.14)';
  for (let x = -40 + (g.ground % 40); x < W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, H - GROUND + 8);
    ctx.lineTo(x + 22, H - GROUND + 8);
    ctx.lineTo(x + 6, H);
    ctx.lineTo(x - 16, H);
    ctx.closePath();
    ctx.fill();
  }

  // bird
  const by = g.birdY;
  const tilt = Math.max(-0.45, Math.min(1.05, g.vy / 700));

  // shadow
  ctx.fillStyle = 'rgba(40,40,110,0.12)';
  ctx.beginPath();
  ctx.ellipse(BIRD_X, by + 24, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(BIRD_X, by);
  ctx.rotate(tilt);

  // body
  const body = ctx.createLinearGradient(-BIRD_R, -BIRD_R, BIRD_R, BIRD_R);
  body.addColorStop(0, '#fde047');
  body.addColorStop(1, '#f59e0b');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, BIRD_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 80, 0, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // belly
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(1, 5, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // wing
  const flap = Math.sin(g.wing) * 5;
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.ellipse(-5, 2 + flap * 0.4, 8.5, 5.5, 0.25 + flap * 0.05, 0, Math.PI * 2);
  ctx.fill();

  // eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(7, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b2040';
  ctx.beginPath();
  ctx.arc(8.6, -6, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // beak
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(13, -1);
  ctx.lineTo(24, 2);
  ctx.lineTo(13, 6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
};

const FlappyBirdGame = () => {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const phaseRef = useRef('idle');
  const shownScore = useRef(0);

  const [phase, setPhase] = useState('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(window.localStorage.getItem('suman-flappy-best')) || 0;
    } catch {
      return 0;
    }
  });

  const game = useRef({
    birdY: H * 0.42,
    vy: 0,
    pipes: [],
    spawnX: 0,
    cloud: 0,
    hill: 0,
    ground: 0,
    wing: 0,
    t: 0,
  });

  const setPhaseBoth = (value) => {
    phaseRef.current = value;
    setPhase(value);
  };

  const start = useCallback(() => {
    const g = game.current;
    g.birdY = H * 0.42;
    g.vy = 0;
    g.pipes = [{ x: W + 90, gapY: H * 0.42, gap: 168, scored: false }];
    g.spawnX = 0;
    g.t = 0;
    shownScore.current = 0;
    setScore(0);
    setPhaseBoth('playing');
  }, []);

  const flap = useCallback(() => {
    if (phaseRef.current === 'playing') {
      game.current.vy = FLAP_V;
    } else if (phaseRef.current === 'idle' || phaseRef.current === 'over') {
      start();
      game.current.vy = FLAP_V;
    }
  }, [start]);

  // main loop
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
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      const g = game.current;
      g.t += dt;
      g.wing += dt * 14;
      g.cloud += dt * (phaseRef.current === 'playing' ? 26 : 10);
      g.hill += dt * (phaseRef.current === 'playing' ? 18 : 7);
      g.ground += dt * (phaseRef.current === 'playing' ? 150 : 60);

      if (phaseRef.current === 'idle') {
        g.birdY = H * 0.42 + Math.sin(g.t * 3) * 9;
        g.vy = 0;
      } else if (phaseRef.current === 'playing') {
        g.vy = Math.min(MAX_FALL, g.vy + GRAVITY * dt);
        g.birdY += g.vy * dt;

        const speed = Math.min(250, 160 + shownScore.current * 4);
        for (const p of g.pipes) p.x -= speed * dt;

        // spawn new pipes
        const lastPipe = g.pipes[g.pipes.length - 1];
        if (!lastPipe || lastPipe.x < W - PIPE_GAP_X) {
          const gap = Math.max(128, 170 - shownScore.current * 2.5);
          const margin = 78;
          const gapY = margin + gap / 2 + Math.random() * (H - GROUND - gap - margin * 2);
          g.pipes.push({ x: W + 20, gapY, gap, scored: false });
        }

        // score
        for (const p of g.pipes) {
          if (!p.scored && p.x + PIPE_W < BIRD_X - BIRD_R) {
            p.scored = true;
            const next = shownScore.current + 1;
            shownScore.current = next;
            setScore(next);
          }
        }
        g.pipes = g.pipes.filter((p) => p.x + PIPE_W + 10 > -10);

        // collisions
        let dead = g.birdY + BIRD_R >= H - GROUND || g.birdY - BIRD_R <= -20;
        for (const p of g.pipes) {
          if (BIRD_X + BIRD_R > p.x && BIRD_X - BIRD_R < p.x + PIPE_W) {
            const topH = p.gapY - p.gap / 2;
            const bottomY = p.gapY + p.gap / 2;
            if (g.birdY - BIRD_R < topH || g.birdY + BIRD_R > bottomY) dead = true;
          }
        }

        if (dead) {
          setPhaseBoth('over');
          const finalScore = shownScore.current;
          setScore(finalScore);
          setBest((prev) => {
            const next = Math.max(prev, finalScore);
            try {
              window.localStorage.setItem('suman-flappy-best', String(next));
            } catch {
              /* storage not available */
            }
            return next;
          });
        }
      } else if (phaseRef.current === 'over') {
        // let the bird fall to the ground
        if (g.birdY + BIRD_R < H - GROUND) {
          g.vy = Math.min(MAX_FALL, g.vy + GRAVITY * dt);
          g.birdY += g.vy * dt;
          if (g.birdY + BIRD_R > H - GROUND) g.birdY = H - GROUND - BIRD_R;
        }
      }

      draw(ctx, g);
      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, []);

  // keyboard + touch
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === ' ' || event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') {
        const tag = event.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        event.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flap]);

  return (
    <div className="gcard fun-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs muted flex items-center gap-2">
            <Bird size={13} /> Flappy Bird · Tap to fly
          </p>
          <h3 className="display mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)]">Fly between the pipes</h3>
          <p className="muted mt-2 max-w-md text-[13px] leading-relaxed">
            Tap or click the sky, or press Space, to make the bird flap. Do not touch the pipes or the ground.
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
              style={{ aspectRatio: `${W} / ${H}` }}
              onPointerDown={(e) => {
                e.preventDefault();
                flap();
              }}
              aria-label="Flappy bird game"
            />

            {(phase === 'playing' || phase === 'over') && (
              <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-white/90 px-3.5 py-1 text-[13px] font-bold text-ink shadow-sm backdrop-blur">
                {score}
              </div>
            )}

            {phase === 'idle' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-6 grid place-items-center p-4">
                <div className="rounded-2xl bg-white/88 px-5 py-4 text-center shadow-[0_12px_30px_rgba(40,40,110,0.14)] backdrop-blur">
                  <p className="display text-[1.4rem] text-ink">Tap to start</p>
                  <p className="muted mt-1 text-[12px]">Tap, click or press Space to flap.</p>
                  <span className="btn-grad mt-3 !px-5 !py-2.5">
                    <Play size={15} /> Start flying
                  </span>
                </div>
              </div>
            )}

            {phase === 'over' && (
              <div className="game-overlay">
                <div>
                  <p className="display text-[1.6rem] text-ink">Ouch! The bird fell</p>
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

          <div className="mt-3 flex items-center justify-center">
            <button
              type="button"
              className="pill-btn !px-6 !py-2.5"
              onPointerDown={(e) => {
                e.preventDefault();
                flap();
              }}
            >
              <Bird size={14} /> Flap
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-[color:var(--border)] bg-white/70 p-5">
          <p className="label-xs muted">How to play</p>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[color:var(--text-2)]">
            <li>• Tap on the game, click, or press Space to flap.</li>
            <li>• Each pipe you pass gives 1 point.</li>
            <li>• The pipes get closer and faster as your score grows.</li>
            <li>• The game ends when the bird hits a pipe or the ground.</li>
          </ul>
          <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--border)] px-4 py-3 text-[12px] text-[color:var(--text-2)]">
            Tip: small, steady taps work better than long presses.
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlappyBirdGame;
