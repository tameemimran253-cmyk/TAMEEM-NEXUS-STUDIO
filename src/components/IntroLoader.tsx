import React, { useEffect, useState } from 'react';

interface IntroLoaderProps {
  onComplete: () => void;
}

export const IntroLoader: React.FC<IntroLoaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 560;
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(step);
      } else {
        setIsExiting(true);
        window.setTimeout(() => {
          onComplete();
        }, 320);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[120] bg-[#F5F1E9] text-[#171717] flex flex-col items-center justify-center px-6 transition-opacity duration-300 select-none ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-hidden={isExiting}
    >
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-1.5">
          <p className="font-editorial text-3xl sm:text-4xl tracking-tight text-[#171717]">
            TAMEEM NEXUS STUDIO
          </p>
          <p className="text-xs font-mono-code tracking-[0.18em] uppercase text-[#8A6F50]">
            Interactive Digital Exhibition
          </p>
        </div>

        <div className="space-y-2">
          <div className="h-[2px] w-full bg-[#171717]/12 overflow-hidden rounded-full">
            <div
              className="h-full bg-[#F15A35] transition-transform duration-75 origin-left"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono-code text-[#756C60]">
            <span>Preparing 3D stage</span>
            <span>{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
