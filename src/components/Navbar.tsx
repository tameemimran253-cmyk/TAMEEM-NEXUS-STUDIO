import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { UserAccountMenu } from './UserAccountMenu';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onStartProject: () => void;
}

const NAV_LINKS = [
  { label: 'WORK', id: 'work' },
  { label: 'SERVICES', id: 'services' },
  { label: 'STUDIO', id: 'studio' },
  { label: 'CONTACT', id: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onStartProject }) => {
  const { user, setAuthModalOpen } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 28);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-200 ${
          isScrolled
            ? 'bg-[#F5F1E9]/95 border-b border-[#171717]/10'
            : 'bg-[#F5F1E9]/88 border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (single line, no descriptor/badge) */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-editorial text-lg md:text-xl tracking-[0.04em] text-[#171717] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A35] rounded"
          >
            TAMEEM NEXUS STUDIO
          </a>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-xs font-medium tracking-[0.14em] text-[#3D3933]"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="editorial-link py-1 text-[#3D3933] hover:text-[#171717] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action (+ logged-in Account menu if authenticated) */}
          <div className="flex items-center gap-3 shrink-0">
            {user && <UserAccountMenu onOpenProjectModal={onStartProject} />}

            <button
              type="button"
              onClick={onStartProject}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A35]"
            >
              <span>START A PROJECT</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-11 h-11 rounded-lg border border-[#171717]/15 text-[#171717] flex items-center justify-center hover:bg-[#EAE3D8] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#F5F1E9] md:hidden flex flex-col justify-between pt-24 pb-10 px-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav className="flex flex-col">
            {NAV_LINKS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="text-left py-5 border-b border-[#171717]/12 flex items-baseline justify-between cursor-pointer"
              >
                <span className="font-editorial text-3xl text-[#171717]">{item.label}</span>
                <span className="text-xs font-mono-code text-[#8A6F50]">0{idx + 1}</span>
              </button>
            ))}
          </nav>

          <div className="space-y-3 pt-8">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartProject();
              }}
              className="w-full py-3.5 rounded-lg bg-[#F15A35] text-[#FFFFFF] font-medium text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>START A PROJECT</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            {!user && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-3 rounded-lg border border-[#171717]/15 text-[#171717] font-medium text-sm cursor-pointer"
              >
                Client / Studio Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};
