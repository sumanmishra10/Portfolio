import React, { useEffect, useRef } from 'react';

const A = [150, 125, 255];
const B = [94, 234, 255];
const LINE = 'rgba(160,170,255,';

const rgba = (color, alpha) =>
  `rgba(${color[0]},${color[1]},${color[2]},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;

const mix = (from, to, k) => [0, 1, 2].map((i) => Math.round(from[i] + (to[i] - from[i]) * k));

const buildGlobe = (count) => {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts = Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r];
  });
  const edges = [];
  pts.forEach((p, i) => {
    const near = [];
    pts.forEach((q, j) => {
      if (i === j) return;
      near.push([j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2]);
    });
    near.sort((x, y) => x[1] - y[1]);
    near.slice(0, 2).forEach(([j]) => {
      if (j > i) edges.push([i, j]);
    });
  });
  return { pts, edges };
};

const HeroField = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let t = 0;
    let last = performance.now();
    let pointer = 0;
    let pointerTarget = 0;
    let globe = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      globe = w >= 1100 ? buildGlobe(88) : null;
    };

    const waveAt = (x, p, shift) => {
      const f1 = 0.0085 / (0.35 + p);
      const f2 = 0.021 / (0.35 + p);
      return (
        Math.sin(x * f1 + t * (0.45 + p * 0.35) + p * 7 + shift) * 0.62 +
        Math.sin(x * f2 - t * 0.55 + p * 3.1 - shift * 0.6) * 0.38
      );
    };

    const drawTerrain = () => {
      const mobile = w < 1000;
      const rows = mobile ? 22 : 36;
      const horizon = h * 0.6;
      const span = h - horizon + 140;
      const shift = pointer * 0.8;
      const glows = [];

      for (let i = 0; i < rows; i += 1) {
        const p = i / (rows - 1);
        const yBase = horizon + span * Math.pow(p, 1.9);
        const amp = 5 + 44 * p;
        const alpha = 0.045 + 0.17 * p;

        ctx.beginPath();
        for (let x = 0; x <= w + 12; x += 12) {
          const y = yBase + amp * waveAt(x, p, shift);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, rgba(A, alpha));
        grad.addColorStop(0.5, rgba(B, alpha * 0.9));
        grad.addColorStop(1, rgba(A, alpha));
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.stroke();

        if (i % 2 === 0 && p > 0.12) {
          const speed = 0.06 + p * 0.05;
          for (let k = 0; k < 2; k += 1) {
            const u = ((t * speed + k * 0.47 + p * 0.31) % 1.2) - 0.1;
            const x = u * w;
            glows.push({ x, y: yBase + amp * waveAt(x, p, shift), r: 9 + 22 * p, k });
          }
        }
      }

      for (const g of glows) {
        const color = g.k === 0 ? B : A;
        const rad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
        rad.addColorStop(0, rgba(color, 0.5));
        rad.addColorStop(0.35, rgba(color, 0.16));
        rad.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = rad;
        ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
        ctx.fillStyle = rgba(mix(A, B, g.k), 0.85);
        ctx.beginPath();
        ctx.arc(g.x, g.y, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawGlobe = () => {
      if (!globe) return;
      const cx = w * 0.87;
      const cy = h * 0.17;
      const radius = Math.min(w * 0.075, 128);
      const ay = t * 0.14;
      const ax = 0.42;
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const { pts, edges } = globe;

      const proj = pts.map(([x, y, z]) => {
        const rx = x * cosY + z * sinY;
        const rz = -x * sinY + z * cosY;
        const ry = y * cosX - rz * sinX;
        const rz2 = y * sinX + rz * cosX;
        const depth = 3.2 / (3.2 + rz2);
        return [cx + rx * radius * depth, cy + ry * radius * depth, rz2, depth];
      });

      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (const [i, j] of edges) {
        const p1 = proj[i];
        const p2 = proj[j];
        if (p1[2] + p2[2] > 0.7) continue;
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
      }
      ctx.strokeStyle = `${LINE}0.16)`;
      ctx.stroke();

      for (const [x, y, z, depth] of proj) {
        const face = (1 - z) / 2;
        const size = 1.2 + 1.7 * face * depth;
        ctx.fillStyle = rgba(mix(A, B, face), 0.2 + 0.75 * face);
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    };

    const frame = (now) => {
      raf = 0;
      if (!visible) return;
      if (now - last >= 33) {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        t += dt;
        pointer += (pointerTarget - pointer) * 0.08;
        ctx.clearRect(0, 0, w, h);
        drawTerrain();
        drawGlobe();
      }
      raf = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduced || raf || document.hidden) return;
      last = performance.now();
      raf = window.requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const redraw = () => {
      ctx.clearRect(0, 0, w, h);
      drawTerrain();
      drawGlobe();
    };

    resize();
    redraw();
    if (!reduced) start();

    const onPointer = (event) => {
      pointerTarget = (event.clientX / window.innerWidth - 0.5) * 2;
    };
    const onResize = () => {
      resize();
      redraw();
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) start();
            else stop();
          })
        : null;
    if (io) io.observe(canvas);

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      if (io) io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
};

export default HeroField;
