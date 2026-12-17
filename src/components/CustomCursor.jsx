import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const CustomCursor = () => {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const dotX = useSpring(x, { stiffness: 900, damping: 50, mass: 0.2 });
  const dotY = useSpring(y, { stiffness: 900, damping: 50, mass: 0.2 });
  const ringX = useSpring(x, { stiffness: 320, damping: 28, mass: 0.4 });
  const ringY = useSpring(y, { stiffness: 320, damping: 28, mass: 0.4 });

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return undefined;

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    const handleMove = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);

      const target = event.target instanceof Element ? event.target.closest('a, button, [data-cursor]') : null;
      setHovering(Boolean(target));
    };

    const handleLeave = () => setVisible(false);
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ x: ringX, y: ringY, opacity: visible ? 1 : 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden md:block"
      >
        <motion.div
          animate={{
            width: hovering ? 54 : pressed ? 20 : 34,
            height: hovering ? 54 : pressed ? 20 : 36,
            backgroundColor: hovering ? 'rgba(34,211,238,0.12)' : 'rgba(34,211,238,0)',
            borderColor: hovering ? '#22d3ee' : '#7c5cff',
          }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          style={{ x: '-50%', y: '-50%' }}
          className="rounded-full border-[1.5px]"
        />
      </motion.div>
      <motion.div
        aria-hidden="true"
        style={{ x: dotX, y: dotY, opacity: visible ? 1 : 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden md:block"
      >
        <motion.div
          animate={{ scale: pressed ? 1.8 : 1 }}
          className="h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]"
          style={{ x: '-50%', y: '-50%' }}
        />
      </motion.div>
    </>
  );
};

export default CustomCursor;
