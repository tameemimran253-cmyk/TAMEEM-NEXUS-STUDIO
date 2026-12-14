import React, { useState } from 'react';
import { processSteps } from '../data/studioData';

export const ProcessSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const progressPercent = ((activeIndex + 1) / processSteps.length) * 100;

  return (
    <section
      id="process"
      className="relative py-24 md:py-32 px-6 md:px-12 bg-[#F5F1E9] text-[#171717] border-b border-[#171717]/10"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#171717]/12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-mono-code tracking-[0.2em] uppercase text-[#8A6F50]">
              How We Work
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#171717] leading-[1.06] tracking-tight">
              Five Disciplined Stages From Idea to Production.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#4A453E] leading-relaxed">
              Every project follows a transparent sequence with defined deliverables at each milestone—Select any stage to inspect what happens next.
            </p>
          </div>
        </div>

        {/* Connected Animated Visual Progress Track */}
        <div className="space-y-8">
          <div className="relative hidden md:block px-2">
            <div className="h-[2px] w-full bg-[#171717]/12 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#F15A35] transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="grid grid-cols-5 gap-4 -mt-3">
              {processSteps.map((step, idx) => {
                const reached = idx <= activeIndex;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="flex flex-col items-start gap-2.5 text-left group cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        idx === activeIndex
                          ? 'bg-[#F15A35] border-[#F15A35]'
                          : reached
                          ? 'bg-[#171717] border-[#171717]'
                          : 'bg-[#F5F1E9] border-[#B69A78] group-hover:border-[#171717]'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F5F1E9]" />
                    </span>
                    <span
                      className={`text-xs font-mono-code tracking-wider transition-colors ${
                        idx === activeIndex ? 'text-[#F15A35] font-medium' : 'text-[#6E675E]'
                      }`}
                    >
                      {step.number} — {step.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5 Interactive Stage Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {processSteps.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`gsap-reveal text-left p-6 rounded-2xl border transition-all duration-300 flex flex-col justify-between gap-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A35] ${
                    isActive
                      ? 'bg-[#171717] text-[#F5F1E9] border-[#171717] -translate-y-1'
                      : 'bg-[#FAF7F2] text-[#171717] border-[#171717]/10 hover:border-[#B69A78]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono-code">
                      <span className={isActive ? 'text-[#F15A35]' : 'text-[#8A6F50]'}>
                        {step.number}
                      </span>
                      <span className={isActive ? 'text-[#B69A78]' : 'text-[#8A8277]'}>
                        Stage {idx + 1}/5
                      </span>
                    </div>

                    <h3 className="font-editorial text-2xl tracking-tight">
                      {step.number} — {step.title}
                    </h3>

                    <p
                      className={`text-xs font-medium ${
                        isActive ? 'text-[#B69A78]' : 'text-[#6E675E]'
                      }`}
                    >
                      {step.tagline}
                    </p>

                    <p
                      className={`text-sm leading-relaxed ${
                        isActive ? 'text-[#D6CFC4]' : 'text-[#4A453E]'
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>

                  <div
                    className={`pt-4 border-t text-xs space-y-1.5 ${
                      isActive ? 'border-[#F5F1E9]/12 text-[#EAE3D8]' : 'border-[#171717]/8 text-[#57524A]'
                    }`}
                  >
                    <span className="block font-mono-code text-[10px] uppercase tracking-wider opacity-70">
                      Deliverables
                    </span>
                    {step.deliverables.map((d) => (
                      <div key={d} className="truncate">
                        {d}
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
