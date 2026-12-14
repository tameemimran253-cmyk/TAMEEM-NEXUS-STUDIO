import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { studioInfo, whyChooseTNS } from '../data/studioData';

interface AboutStudioSectionProps {
  onStartProject: () => void;
}

export const AboutStudioSection: React.FC<AboutStudioSectionProps> = ({ onStartProject }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: nx, y: ny });
  };

  return (
    <section
      id="studio"
      className="relative py-24 md:py-36 px-6 md:px-12 bg-[#171717] text-[#F5F1E9] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto space-y-20">
        {/* Top Editorial Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Layered Editorial Typography */}
          <div className="lg:col-span-7 space-y-8 gsap-reveal">
            <div className="space-y-4">
              <p className="text-xs font-mono-code tracking-[0.22em] uppercase text-[#B69A78]">
                About Tameem Nexus Studio · {studioInfo.location}
              </p>

              <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] text-[#F5F1E9] leading-[1.04] tracking-tight">
                {studioInfo.aboutTitle}
              </h2>
            </div>

            <p className="text-base sm:text-lg text-[#CFC6B8] leading-relaxed max-w-2xl">
              {studioInfo.aboutDescription}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-8 border-t border-[#F5F1E9]/12">
              <div className="pt-6">
                <p className="text-xs font-mono-code uppercase tracking-wider text-[#B69A78]">
                  Studio Founder
                </p>
                <p className="font-editorial text-2xl text-[#F5F1E9] mt-1">
                  {studioInfo.founder}
                </p>
                <p className="text-xs text-[#9E968A] mt-0.5">{studioInfo.founderTitle}</p>
              </div>

              <div className="pt-6">
                <button
                  type="button"
                  onClick={onStartProject}
                  className="px-6 py-3 rounded-lg bg-[#F15A35] text-[#FFFFFF] hover:bg-[#d94d2b] text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Discuss Your Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Subtle Interactive 3D Spatial Architecture Sculpture */}
          <div className="lg:col-span-5 gsap-reveal">
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setTilt({ x: 0, y: 0 })}
              className="relative aspect-[4/5] w-full max-w-md mx-auto rounded-2xl bg-[#0B0B0B] border border-[#F5F1E9]/12 p-8 flex items-center justify-center overflow-hidden"
              style={{ perspective: '1000px' }}
            >
              {/* Subtle Architectural Grid Backdrop */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(182,154,120,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(182,154,120,0.22) 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />

              {/* Multi-layered 3D Parallax Plates */}
              <div
                className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateY(${tilt.x * 12}deg) rotateX(${-tilt.y * 10}deg)`,
                }}
              >
                {/* Back Layer: Bronze Wireframe Ring */}
                <div
                  className="absolute w-56 h-56 rounded-full border border-[#B69A78]/45"
                  style={{ transform: 'translateZ(-36px)' }}
                />

                {/* Mid Layer: Warm Ivory Monolith Card */}
                <div
                  className="relative w-60 sm:w-64 rounded-2xl bg-[#F5F1E9] text-[#171717] p-6 shadow-2xl border border-[#B69A78]/30 space-y-5"
                  style={{ transform: 'translateZ(18px)' }}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-code text-[#756C60]">
                    <span>STUDIO THESIS</span>
                    <span className="text-[#F15A35]">01</span>
                  </div>

                  <p className="font-editorial text-2xl leading-snug text-[#171717]">
                    Clarity in interface. Depth in motion. Rigor in code.
                  </p>

                  <div className="pt-4 border-t border-[#171717]/12 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="block font-mono-code text-[10px] text-[#8A6F50]">SURFACE</span>
                      <span className="font-medium text-[#171717]">Editorial 3D</span>
                    </div>
                    <div>
                      <span className="block font-mono-code text-[10px] text-[#8A6F50]">CORE</span>
                      <span className="font-medium text-[#171717]">Full-Stack AI</span>
                    </div>
                  </div>
                </div>

                {/* Front Floating Accent Plate */}
                <div
                  className="absolute -bottom-2 right-2 sm:right-4 px-4 py-3 rounded-xl bg-[#171717] border border-[#F15A35]/60 text-xs font-mono-code text-[#F5F1E9] shadow-xl"
                  style={{ transform: 'translateZ(56px)' }}
                >
                  <span className="text-[#F15A35]">TNS</span> · Spatial Interactive Architecture
                </div>
              </div>

              <span className="absolute bottom-4 left-6 text-[11px] font-mono-code text-[#8A8277]">
                Move cursor to shift perspective
              </span>
            </div>
          </div>
        </div>

        {/* Studio Principles Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-[#F5F1E9]/12">
          {whyChooseTNS.map((principle) => (
            <div key={principle.number} className="space-y-3 gsap-reveal">
              <span className="text-xs font-mono-code text-[#F15A35]">{principle.number}</span>
              <h3 className="font-editorial text-2xl text-[#F5F1E9]">{principle.title}</h3>
              <p className="text-sm text-[#B8B0A4] leading-relaxed">{principle.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
