import React, { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface CinematicChapter {
  index: string;
  label: string;
  sectionId: string;
}

export const CINEMATIC_CHAPTERS: CinematicChapter[] = [
  { index: '01', label: 'INTRODUCTION', sectionId: 'hero' },
  { index: '02', label: 'DIGITAL DEVICES', sectionId: 'hero-devices' },
  { index: '03', label: 'HARDWARE TECHNOLOGY', sectionId: 'hardware-3d' },
  { index: '04', label: 'ARTIFICIAL INTELLIGENCE', sectionId: 'neural-ai-3d' },
  { index: '05', label: 'AUTOMATION', sectionId: 'automation-3d' },
  { index: '06', label: 'SERVICES', sectionId: 'services' },
  { index: '07', label: 'STUDIO', sectionId: 'studio' },
  { index: '08', label: 'CONTACT', sectionId: 'contact' },
];

interface ScrollSceneControllerProps {
  heroProgress: number;
  onNavigateChapter: (sectionId: string) => void;
}

/**
 * Scroll-Controlled Cinematic Storytelling Controller (GSAP ScrollTrigger):
 * Tracks the active chapter across the 8-scene exhibition journey and provides
 * a quiet, non-intrusive bottom-left chapter navigator on large viewports.
 */
export const ScrollSceneController: React.FC<ScrollSceneControllerProps> = ({
  heroProgress,
  onNavigateChapter,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  // Sync Scene 01 vs Scene 02 while inside Hero scroll track
  useEffect(() => {
    if (activeIndex <= 1) {
      setActiveIndex(heroProgress >= 0.45 ? 1 : 0);
    }
  }, [heroProgress, activeIndex]);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    const sectionPairs: { id: string; chapterIdx: number }[] = [
      { id: 'hero', chapterIdx: 0 },
      { id: 'hardware-3d', chapterIdx: 2 },
      { id: 'neural-ai-3d', chapterIdx: 3 },
      { id: 'automation-3d', chapterIdx: 4 },
      { id: 'services', chapterIdx: 5 },
      { id: 'studio', chapterIdx: 6 },
      { id: 'contact', chapterIdx: 7 },
    ];

    sectionPairs.forEach(({ id, chapterIdx }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 52%',
        end: 'bottom 48%',
        onEnter: () => setActiveIndex(chapterIdx),
        onEnterBack: () => setActiveIndex(chapterIdx),
      });
      triggers.push(st);
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  const current = CINEMATIC_CHAPTERS[activeIndex] || CINEMATIC_CHAPTERS[0];

  return (
    <aside
      aria-label="Exhibition chapter navigation"
      className="hidden xl:flex fixed bottom-5 left-5 z-30 flex-col items-start gap-2"
    >
      {isExpanded && (
        <nav className="rounded-xl bg-[#171717] text-[#F5F1E9] border border-[#B69A78]/30 shadow-2xl p-2 w-64 space-y-0.5">
          {CINEMATIC_CHAPTERS.map((ch, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={ch.index}
                type="button"
                onClick={() => {
                  onNavigateChapter(ch.sectionId);
                  setIsExpanded(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-[11px] font-mono-code tracking-wider flex items-center justify-between transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#F15A35] text-[#FFFFFF] font-medium'
                    : 'text-[#D6CFC4] hover:bg-[#F5F1E9]/10 hover:text-[#F5F1E9]'
                }`}
              >
                <span>
                  {ch.index} · {ch.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="px-3.5 py-2 rounded-lg bg-[#171717]/92 text-[#F5F1E9] border border-[#F5F1E9]/16 hover:border-[#F15A35] shadow-lg text-[11px] font-mono-code tracking-[0.12em] uppercase transition-colors flex items-center gap-2.5 cursor-pointer"
      >
        <span className="text-[#F15A35]">{current.index}</span>
        <span>{current.label}</span>
        <span className="text-[#8E867B]">· 08</span>
      </button>
    </aside>
  );
};
