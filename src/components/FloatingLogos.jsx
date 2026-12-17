import React from 'react';

const logos = [
  '/assets/skills/csharp.svg',
  '/assets/skills/dotnet.svg',
  '/assets/skills/react.svg',
  '/assets/skills/typescript.svg',
  '/assets/skills/javascript.svg',
  '/assets/skills/flutter.svg',
  '/assets/skills/dart.svg',
  '/assets/skills/sqlserver.svg',
  '/assets/skills/postgresql.svg',
  '/assets/skills/docker.svg',
  '/assets/skills/git.svg',
  '/assets/skills/tailwind.svg',
  '/assets/skills/cloudflare.svg',
  '/assets/skills/linux.svg',
  '/assets/skills/csharp.svg',
  '/assets/skills/react.svg',
];

// Deterministic layout so the float pattern stays stable between renders.
const makeItems = (count) => {
  let seed = 20261217;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    src: logos[i % logos.length],
    left: `${(rand() * 96).toFixed(2)}%`,
    size: `${Math.round(28 + rand() * 44)}px`,
    duration: `${(20 + rand() * 22).toFixed(1)}s`,
    delay: `${(-rand() * 40).toFixed(1)}s`,
    sway: `${(5 + rand() * 6).toFixed(1)}s`,
    drift: `${Math.round(-70 + rand() * 140)}px`,
    opacity: (0.2 + rand() * 0.16).toFixed(2),
  }));
};

const items = makeItems(18);

const FloatingLogos = () => (
  <div className="bg-logos" aria-hidden="true">
    {items.map((item) => (
      <span
        key={item.id}
        className="bg-logo"
        style={{
          left: item.left,
          width: item.size,
          '--d': item.duration,
          '--delay': item.delay,
          '--sway': item.sway,
          '--drift': item.drift,
          '--o': item.opacity,
        }}
      >
        <img src={item.src} alt="" loading="lazy" draggable="false" />
      </span>
    ))}
  </div>
);

export default FloatingLogos;
