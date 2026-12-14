import React, { useEffect } from 'react';
import { X, ArrowUpRight, Layers } from 'lucide-react';
import { ProjectItem } from '../data/studioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onOpenContact: (serviceCategory?: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onOpenContact,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-[#0B0B0B]/75 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl bg-[#F5F1E9] text-[#171717] border border-[#171717]/15 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-[#171717]/10 bg-[#EAE3D8]">
          <div className="flex items-center gap-2 text-xs font-mono-code text-[#57524A]">
            <span className="text-[#F15A35] font-medium">{project.conceptLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close concept details"
            className="p-2 rounded-lg text-[#4A453E] hover:text-[#171717] hover:bg-[#171717]/8 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
          <div className="rounded-xl overflow-hidden border border-[#171717]/12 bg-[#0B0B0B] aspect-[16/9]">
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7 space-y-4">
              <h2
                id="project-modal-title"
                className="font-editorial text-3xl sm:text-4xl text-[#171717]"
              >
                {project.title}
              </h2>
              <p className="text-base text-[#35322D] leading-relaxed">
                {project.description}
              </p>
              <div className="pt-2 space-y-2">
                <p className="text-xs font-mono-code uppercase tracking-wider text-[#8A6F50]">
                  Architecture Notes
                </p>
                <p className="text-sm text-[#4A453E] leading-relaxed">
                  {project.architectureNotes}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 space-y-6 bg-[#EAE3D8] p-6 rounded-xl border border-[#171717]/8">
              <div className="space-y-3">
                <p className="text-xs font-mono-code uppercase tracking-wider text-[#8A6F50]">
                  Concept Classification
                </p>
                <div className="space-y-2.5 text-sm">
                  {project.stats.map((st) => (
                    <div
                      key={st.label}
                      className="flex items-center justify-between border-b border-[#171717]/10 pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="text-[#57524A]">{st.label}</span>
                      <span className="font-mono-code font-medium text-[#171717]">
                        {st.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-mono-code uppercase tracking-wider text-[#8A6F50]">
                  Purpose
                </p>
                <p className="text-xs text-[#4A453E] leading-relaxed">
                  {project.impact}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const cat = project.category;
                    onClose();
                    onOpenContact(cat);
                  }}
                  className="w-full py-3 px-4 rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>Enquire About Similar Build</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
