import React, { useState } from 'react';
import { ArrowUpRight, Monitor, Smartphone, Layers, Workflow } from 'lucide-react';
import { projectsData, ProjectItem } from '../data/studioData';

interface PortfolioSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES = [
  'All Concepts',
  'Web Development',
  'App Development',
  'AI Agent Services',
  'Software Automation',
];

const DeviceBadgeIcon: React.FC<{ frame: ProjectItem['deviceFrame'] }> = ({ frame }) => {
  switch (frame) {
    case 'browser':
      return <Monitor className="w-3.5 h-3.5 text-[#8A6F50]" />;
    case 'mobile':
      return <Smartphone className="w-3.5 h-3.5 text-[#8A6F50]" />;
    case 'spatial':
      return <Layers className="w-3.5 h-3.5 text-[#8A6F50]" />;
    case 'workflow':
      return <Workflow className="w-3.5 h-3.5 text-[#8A6F50]" />;
  }
};

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ onSelectProject }) => {
  const [activeCategory, setActiveCategory] = useState<string>('All Concepts');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleProjects =
    activeCategory === 'All Concepts'
      ? projectsData
      : projectsData.filter((p) => p.category === activeCategory);

  return (
    <section
      id="work"
      className="relative py-24 md:py-32 px-6 md:px-12 bg-[#F5F1E9] text-[#171717]"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#171717]/12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-mono-code tracking-[0.2em] uppercase text-[#8A6F50]">
              Selected Concepts &amp; Prototypes
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#171717] leading-[1.06] tracking-tight">
              Digital Product Studies.
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="text-base text-[#4A453E] leading-relaxed">
              Every piece below is an internal studio demo concept designed to demonstrate our visual language, browser architecture, device craft, and system engineering.
            </p>
          </div>
        </div>

        {/* Interactive Category Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter demo concepts by discipline"
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EAE3D8] border border-[#171717]/10"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#171717] text-[#F5F1E9]'
                      : 'text-[#4A453E] hover:text-[#171717]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-mono-code text-[#756C60]">
            Showing {visibleProjects.length} of {projectsData.length} labelled demo concepts
          </p>
        </div>

        {/* Asymmetric Editorial Grid with Floating Browser & Device Frames */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {visibleProjects.map((project, index) => {
            const isWide = visibleProjects.length > 1 && (index === 0 || index === 3);
            const colSpan = isWide ? 'lg:col-span-7' : 'lg:col-span-5';
            const imgFailed = failedImages[project.id];

            return (
              <article
                key={project.id}
                onClick={() => onSelectProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${project.title} demo concept`}
                className={`${colSpan} gsap-reveal group flex flex-col justify-between rounded-2xl bg-[#FAF7F2] border border-[#171717]/10 hover:border-[#B69A78] transition-all duration-300 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A35]`}
              >
                {/* Floating Mockup Stage */}
                <div className="relative bg-[#EAE3D8] p-5 sm:p-7 overflow-hidden border-b border-[#171717]/8">
                  {/* Mockup Top Bar for Browser / Device Framing */}
                  <div className="rounded-xl overflow-hidden bg-[#0B0B0B] border border-[#171717]/15 shadow-[0_18px_40px_rgba(23,20,16,0.14)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.01]">
                    {project.deviceFrame === 'browser' && (
                      <div className="flex items-center justify-between px-4 py-2.5 bg-[#171717] border-b border-[#F5F1E9]/10">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#B69A78]/70" />
                          <span className="w-2 h-2 rounded-full bg-[#F5F1E9]/30" />
                          <span className="w-2 h-2 rounded-full bg-[#F5F1E9]/20" />
                        </div>
                        <span className="text-[11px] font-mono-code text-[#A69D8F] truncate max-w-[200px]">
                          concept · {project.id}
                        </span>
                        <span className="text-[10px] font-mono-code text-[#F15A35] uppercase">
                          Demo
                        </span>
                      </div>
                    )}

                    <div className={`relative w-full overflow-hidden ${isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
                      {!imgFailed ? (
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#171717] text-[#F5F1E9] p-6 text-center gap-2">
                          <DeviceBadgeIcon frame={project.deviceFrame} />
                          <span className="font-editorial text-xl">{project.title}</span>
                          <span className="text-xs font-mono-code text-[#B69A78]">
                            {project.conceptLabel} · {project.category}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Editorial Card Metadata & Description */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-mono-code text-[#756C60]">
                      <DeviceBadgeIcon frame={project.deviceFrame} />
                      <span className="text-[#F15A35] font-medium">{project.conceptLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.year}</span>
                    </div>

                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#171717] group-hover:text-[#F15A35] transition-colors">
                      {project.title}
                    </h3>

                    <p className="text-sm text-[#4A453E] leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#171717]/10 flex items-center justify-between gap-4">
                    <span className="text-xs font-mono-code text-[#6E675E] truncate">
                      {project.tags.filter((t) => t !== 'Demo Concept').join(' · ')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] group-hover:text-[#F15A35] transition-colors whitespace-nowrap shrink-0">
                      <span>Inspect Concept</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
