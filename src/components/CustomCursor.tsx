import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currX = -100;
    let currY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], input, select, textarea, canvas')
      );
      setIsInteractive(interactive);
    };

    const animate = () => {
      currX += (targetX - currX) * 0.22;
      currY += (targetY - currY) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currX}px, ${currY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[110] pointer-events-none rounded-full transition-[width,height,border-color,opacity] duration-150 ${
        isInteractive
          ? 'w-9 h-9 border border-[#F15A35] opacity-80'
          : 'w-5 h-5 border border-[#171717]/40 opacity-50'
      }`}
    />
  );
};
