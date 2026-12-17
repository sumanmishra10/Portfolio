import React, { useEffect, useRef } from 'react';

const SiteBackground = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (window.innerWidth < 768) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;
    let lastScroll = 0;
    let lastDraw = 0;
    let mx = -9999;
    let my = -9999;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    size();

    const count = Math.max(24, Math.min(56, Math.round((w * h) / 34000)));
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14,
      r: Math.random() * 1.4 + 0.6,
    }));

    const draw = (now = performance.now()) => {
      if (!running) return;
      if (now - lastScroll < 200 || now - lastDraw < 33) {
        raf = window.requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(150,125,255,0.22)';
      for (const p of pts) {
        const dx = p.x - mx;
        const dy = p.y - my;
        const d = Math.hypot(dx, dy);
        if (d < 130 && d > 0.01) {
          const f = ((130 - d) / 130) * 1.5;
          p.x += (dx / d) * f;
          p.y += (dy / d) * f;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        else if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        else if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(draw);
    };

    const onMove = (event) => {
      mx = event.clientX;
      my = event.clientY;
    };
    const onScroll = () => {
      lastScroll = performance.now();
    };
    const onResize = () => {
      size();
    };
    const onVisibility = () => {
      running = !document.hidden;
      if (running) {
        raf = window.requestAnimationFrame(draw);
      } else {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="site-bg-canvas" />;
};

export default SiteBackground;
