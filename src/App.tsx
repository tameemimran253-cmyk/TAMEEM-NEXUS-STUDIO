import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  RotateCcw,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { Navbar } from './components/Navbar';
import { CustomCursor } from './components/CustomCursor';
import { IntroLoader } from './components/IntroLoader';
import { Hero3DWorld } from './components/3d/Hero3DWorld';
import { MotherboardScene } from './components/3d/MotherboardScene';
import { NeuralNetworkScene } from './components/3d/NeuralNetworkScene';
import { AutomationScene } from './components/3d/AutomationScene';
import { DigitalDeviceGallery } from './components/3d/DigitalDeviceGallery';
import { ScrollSceneController } from './components/3d/ScrollSceneController';
import { ActiveServiceKey } from './components/3d/ServiceShowcase3D';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import { AboutStudioSection } from './components/AboutStudioSection';
import { ProcessSection } from './components/ProcessSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { ContactModal } from './components/ContactModal';
import { DemoModal } from './components/DemoModal';
import { PricingModal } from './components/PricingModal';
import { ProfileModal } from './components/ProfileModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { AuthScreen } from './components/AuthScreen';
import { NexusAIAssistant } from './components/NexusAIAssistant';
import { AuthProvider, useAuth } from './context/AuthContext';

import {
  studioInfo,
  exhibitionCardsData,
  ExhibitionCardSpec,
  ProjectItem,
} from './data/studioData';
import { servicesDataFull, ServiceData } from './data/servicesPricingData';

gsap.registerPlugin(ScrollTrigger);

function MainStudioExperience() {
  const { user, authModalOpen, setAuthModalOpen, setNexusChatOpen } = useAuth();

  const [introLoading, setIntroLoading] = useState(true);
  const [selectedCard, setSelectedCard] = useState<ExhibitionCardSpec | null>(null);
  const [hoveredCard, setHoveredCard] = useState<ExhibitionCardSpec | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [heroScrollUIProgress, setHeroScrollUIProgress] = useState(0);

  const [activeServiceId, setActiveServiceId] = useState<ActiveServiceKey>('web-dev');
  const [preselectedEnquiryType, setPreselectedEnquiryType] = useState<string>('Web Development');

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [selectedServiceForModal, setSelectedServiceForModal] = useState<string>('web-dev');
  const [selectedTierForModal, setSelectedTierForModal] = useState<
    { name: string; price: string } | undefined
  >(undefined);
  const [selectedDemoService, setSelectedDemoService] = useState<ServiceData | null>(null);
  const [selectedPricingService, setSelectedPricingService] = useState<ServiceData | null>(null);

  const mainRef = useRef<HTMLDivElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);

  // Track continuous scroll choreography progress through Scenes 01 & 02 (Hero 3D World)
  useEffect(() => {
    let lastReported = -1;
    const updateScroll = () => {
      const track = heroTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      scrollProgressRef.current = clamped;

      // Throttle React state updates to avoid re-rendering on every pixel
      const stepped = Math.round(clamped * 20) / 20;
      if (stepped !== lastReported) {
        lastReported = stepped;
        setHeroScrollUIProgress(stepped);
      }
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    updateScroll();
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // GSAP ScrollTrigger Editorial Typography Reveals (respecting reduced motion)
  useEffect(() => {
    if (introLoading) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const reveals = document.querySelectorAll('.gsap-reveal');
      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [introLoading]);

  const scrollToSection = (id: string) => {
    if (id === 'hero-devices') {
      const hero = heroTrackRef.current;
      if (hero) {
        const targetTop = hero.offsetTop + Math.max(0, hero.offsetHeight - window.innerHeight) * 0.72;
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExploreServiceFromCard = (card: ExhibitionCardSpec) => {
    setSelectedCard(null);
    const serviceKey = card.serviceId as ActiveServiceKey;
    setActiveServiceId(serviceKey);
    scrollToSection('services');
  };

  const handleStartEnquiryWithService = (serviceLabel: string) => {
    setPreselectedEnquiryType(serviceLabel);
    scrollToSection('contact');
  };

  const handleOpenContactModalWithService = (serviceId: string) => {
    setSelectedServiceForModal(serviceId);
    setSelectedTierForModal(undefined);
    setIsContactModalOpen(true);
  };

  const handleSelectTierForContact = (
    serviceId: string,
    tierName: string,
    tierPrice: string
  ) => {
    setSelectedServiceForModal(serviceId);
    setSelectedTierForModal({ name: tierName, price: tierPrice });
    setIsContactModalOpen(true);
  };

  const isScene02Active = heroScrollUIProgress >= 0.45;

  return (
    <div
      ref={mainRef}
      className="relative min-h-screen bg-[#F5F1E9] text-[#171717] selection:bg-[#F15A35]/20 selection:text-[#0B0B0B] overflow-x-clip"
    >
      {/* Page-Loading Curtain */}
      {introLoading && <IntroLoader onComplete={() => setIntroLoading(false)} />}

      {/* Subtle Cursor Interaction */}
      <CustomCursor />

      {/* Minimal 3-Zone Top Navigation */}
      <Navbar onStartProject={() => scrollToSection('contact')} />

      {/* 8-Scene Scroll Storytelling Chapter Controller */}
      <ScrollSceneController
        heroProgress={heroScrollUIProgress}
        onNavigateChapter={(id) => scrollToSection(id)}
      />

      {/* =====================================================================
          SCENE 01 — INTRODUCTION & SCENE 02 — DIGITAL DEVICES
          Full-Screen Real-Time 3D Digital Exhibition with Smartphone, Laptop,
          Glass UI Panels, Clickable Cards, Light Rings & Instanced Particles.
         ===================================================================== */}
      <section
        id="hero"
        ref={heroTrackRef}
        className="relative h-[175vh] bg-[#F5F1E9]"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Interactive Real-Time 3D WebGL World */}
          <div className="absolute inset-0 z-0">
            <Hero3DWorld
              selectedCardId={selectedCard?.id || null}
              onSelectCard={(card) => setSelectedCard(card)}
              onHoverCard={(card) => setHoveredCard(card)}
              scrollProgressRef={scrollProgressRef}
            />
          </div>

          {/* Left Editorial Typography & CTAs (pointer-events-none preserves 3D raycasting) */}
          <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-24 pb-28 flex flex-col justify-between pointer-events-none">
            <div className="max-w-xl space-y-5 my-auto">
              <div className="space-y-2.5">
                <p className="text-[11px] sm:text-xs font-mono-code tracking-[0.22em] uppercase text-[#8A6F50]">
                  {isScene02Active
                    ? 'Scene 02 · Digital Devices & Spatial Workstations'
                    : `Scene 01 · Interactive 3D Exhibition · ${studioInfo.location}`}
                </p>

                <h1 className="font-editorial text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] text-[#171717] leading-[0.95] tracking-[-0.02em]">
                  <span className="block">{studioInfo.heroHeadlineLine1}</span>
                  <span className="block text-[#171717]">{studioInfo.heroHeadlineLine2}</span>
                </h1>
              </div>

              <div className="space-y-3 max-w-md bg-[#F5F1E9]/90 p-4 sm:p-0 sm:bg-transparent rounded-xl">
                <p className="text-xs sm:text-sm font-semibold tracking-[0.08em] uppercase text-[#171717]">
                  {studioInfo.heroSupportingHeadline}
                </p>
                <p className="text-sm sm:text-base text-[#4A453E] leading-relaxed">
                  {studioInfo.heroDescription}
                </p>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => scrollToSection('hardware-3d')}
                  className="px-6 py-3 min-h-[44px] rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] text-xs font-medium tracking-[0.12em] uppercase transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>EXPLORE OUR WORK</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="px-6 py-3 min-h-[44px] rounded-lg border border-[#171717]/25 bg-[#F5F1E9]/94 text-[#171717] hover:border-[#F15A35] hover:text-[#F15A35] text-xs font-medium tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  START A PROJECT
                </button>
              </div>
            </div>
          </div>

          {/* Clicked 3D Floating Card Inspection Panel */}
          {selectedCard && (
            <div
              role="dialog"
              aria-label={`${selectedCard.title} details`}
              className="absolute right-4 sm:right-8 bottom-24 z-30 w-[calc(100vw-2rem)] sm:w-[390px] rounded-2xl bg-[#171717] text-[#F5F1E9] border border-[#B69A78]/35 shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                    {selectedCard.index} · {selectedCard.category}
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-3xl text-[#F5F1E9] mt-1">
                    {selectedCard.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  aria-label="Return card to 3D orbit"
                  className="p-2 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-[#CFC6B8] leading-relaxed">
                {selectedCard.description}
              </p>

              <div className="space-y-2 pt-2 border-t border-[#F5F1E9]/12">
                {selectedCard.capabilities.map((cap) => (
                  <div key={cap} className="flex items-start gap-2 text-xs text-[#EAE3D8]">
                    <Check className="w-3.5 h-3.5 text-[#F15A35] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleExploreServiceFromCard(selectedCard)}
                  className="flex-1 py-2.5 px-4 min-h-[44px] rounded-lg bg-[#F15A35] text-[#FFFFFF] hover:bg-[#d94d2b] text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{selectedCard.ctaLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  aria-label="Reset 3D view"
                  className="p-2.5 min-w-[44px] min-h-[44px] rounded-lg border border-[#F5F1E9]/20 text-[#EAE3D8] hover:border-[#F5F1E9] transition-colors flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Bottom 3D Exhibition Dock (Zero mid-viewport occlusion) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(860px,94vw)] flex flex-col items-center pointer-events-none">
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="pointer-events-auto mb-1.5 px-3 py-1 rounded-t-lg bg-[#EAE3D8]/95 border border-b-0 border-[#171717]/12 text-[11px] font-mono-code text-[#4A453E] hover:text-[#171717] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {dockExpanded ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Hide 3D Cards Index</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Inspect 3D Cards ({exhibitionCardsData.length})</span>
                </>
              )}
            </button>

            {dockExpanded && (
              <div className="pointer-events-auto w-full rounded-xl bg-[#FAF7F2]/95 border border-[#171717]/14 shadow-lg px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto">
                <div className="flex items-center gap-1.5">
                  {exhibitionCardsData.map((card) => {
                    const isSelected = selectedCard?.id === card.id;
                    const isHovered = hoveredCard?.id === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setSelectedCard(isSelected ? null : card)}
                        className={`px-3 py-2 min-h-[38px] rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[#F15A35] text-[#FFFFFF] font-medium'
                            : isHovered
                            ? 'bg-[#171717] text-[#F5F1E9]'
                            : 'text-[#3D3933] hover:bg-[#EAE3D8]'
                        }`}
                      >
                        <span className="font-mono-code mr-1.5 opacity-70">{card.index}</span>
                        <span>{card.category}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedCard && (
                  <button
                    type="button"
                    onClick={() => setSelectedCard(null)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono-code text-[#57524A] hover:text-[#171717] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 03 — HARDWARE TECHNOLOGY (Interactive 3D Motherboard & CPU)
         ===================================================================== */}
      <MotherboardScene />

      {/* =====================================================================
          SCENE 04 — ARTIFICIAL INTELLIGENCE (3D Neural Network / NEXUS AI)
         ===================================================================== */}
      <NeuralNetworkScene
        onLaunchNexusAI={() => setNexusChatOpen(true)}
        onExploreAIServices={() => {
          setActiveServiceId('ai-solutions');
          scrollToSection('services');
        }}
      />

      {/* =====================================================================
          SCENE 05 — AUTOMATION (Spatial 3D Software Automation Workflow)
         ===================================================================== */}
      <AutomationScene
        onStartAutomationEnquiry={() => handleStartEnquiryWithService('Software Automation')}
      />

      {/* =====================================================================
          SCENE 06 — SERVICES (3D Web/App Workstation + 4 Services + Unavailable)
         ===================================================================== */}
      <ServicesSection
        activeServiceId={activeServiceId}
        onActiveServiceChange={(id) => setActiveServiceId(id)}
        onOpenDemo={(service) => setSelectedDemoService(service)}
        onOpenPricing={(service) => setSelectedPricingService(service)}
        onStartEnquiryWithService={handleStartEnquiryWithService}
      />

      {/* =====================================================================
          PREMIUM 3D OBJECT GALLERY (Independent Objects A – H)
         ===================================================================== */}
      <DigitalDeviceGallery />

      {/* =====================================================================
          EDITORIAL DEMO CONCEPT PORTFOLIO
         ===================================================================== */}
      <PortfolioSection onSelectProject={(p) => setSelectedProject(p)} />

      {/* =====================================================================
          SCENE 07 — STUDIO (About The Studio + 5-Stage Process)
         ===================================================================== */}
      <AboutStudioSection onStartProject={() => scrollToSection('contact')} />
      <ProcessSection />

      {/* =====================================================================
          SCENE 08 — CONTACT (Direct Channels + Honest Backend Project Enquiry)
         ===================================================================== */}
      <ContactSection preselectedProjectType={preselectedEnquiryType} />

      {/* =====================================================================
          QUIET EDITORIAL FOOTER
         ===================================================================== */}
      <footer className="bg-[#0B0B0B] text-[#F5F1E9] pt-16 pb-12 px-6 md:px-12 border-t border-[#F5F1E9]/10">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-[#F5F1E9]/12">
            <div className="space-y-1.5">
              <p className="font-editorial text-2xl sm:text-3xl tracking-tight text-[#F5F1E9]">
                TAMEEM NEXUS STUDIO
              </p>
              <p className="text-xs font-mono-code text-[#B69A78]">
                {studioInfo.founder} · {studioInfo.location}
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-6 text-xs font-medium tracking-[0.14em] text-[#BDB5A9]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('work')}
                className="hover:text-[#F5F1E9] transition-colors cursor-pointer"
              >
                WORK
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="hover:text-[#F5F1E9] transition-colors cursor-pointer"
              >
                SERVICES
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('object-gallery-3d')}
                className="hover:text-[#F5F1E9] transition-colors cursor-pointer"
              >
                3D GALLERY
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('studio')}
                className="hover:text-[#F5F1E9] transition-colors cursor-pointer"
              >
                STUDIO
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="hover:text-[#F5F1E9] transition-colors cursor-pointer"
              >
                CONTACT
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="text-[#B69A78] hover:text-[#F15A35] transition-colors cursor-pointer"
                >
                  ACCOUNT SIGN IN
                </button>
              )}
            </nav>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono-code text-[#8E867B]">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={studioInfo.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F5F1E9] transition-colors"
              >
                WhatsApp: {studioInfo.whatsappNumber}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={`tel:${studioInfo.phoneRaw}`}
                className="hover:text-[#F5F1E9] transition-colors"
              >
                Phone: {studioInfo.phoneNumber}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={`mailto:${studioInfo.email}`}
                className="hover:text-[#F5F1E9] transition-colors"
              >
                {studioInfo.email}
              </a>
            </div>
            <p>{studioInfo.copyright}</p>
          </div>
        </div>
      </footer>

      {/* Preserved Nexus AI Assistant */}
      <NexusAIAssistant
        onOpenProjectModal={() => scrollToSection('contact')}
        onOpenPricingModal={() => setSelectedPricingService(servicesDataFull[0])}
        onNavigateSection={(id) => scrollToSection(id)}
      />

      {/* Preserved Modals & Authentication Flows */}
      {authModalOpen && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-[#0B0B0B]/85">
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close sign in screen"
            className="fixed top-5 right-5 z-[120] p-2.5 rounded-full bg-[#F5F1E9] text-[#171717] hover:bg-[#F15A35] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <AuthScreen onAuthenticated={() => setAuthModalOpen(false)} />
        </div>
      )}

      <ProfileModal />
      <AdminDashboardModal />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenContact={(category) => {
          if (category) setPreselectedEnquiryType(category);
          scrollToSection('contact');
        }}
      />

      <DemoModal
        service={selectedDemoService}
        isOpen={Boolean(selectedDemoService)}
        onClose={() => setSelectedDemoService(null)}
        onOpenPricing={(service) => {
          setSelectedDemoService(null);
          setSelectedPricingService(service);
        }}
        onOpenContact={(serviceId) => {
          setSelectedDemoService(null);
          handleOpenContactModalWithService(serviceId);
        }}
      />

      <PricingModal
        service={selectedPricingService}
        isOpen={Boolean(selectedPricingService)}
        onClose={() => setSelectedPricingService(null)}
        onSelectTierForContact={(serviceId, tierName, tierPrice) => {
          setSelectedPricingService(null);
          handleSelectTierForContact(serviceId, tierName, tierPrice);
        }}
        onOpenDemo={(service) => {
          setSelectedPricingService(null);
          setSelectedDemoService(service);
        }}
      />

      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => {
          setIsContactModalOpen(false);
          setSelectedTierForModal(undefined);
        }}
        defaultService={selectedServiceForModal}
        defaultTier={selectedTierForModal}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainStudioExperience />
    </AuthProvider>
  );
}
