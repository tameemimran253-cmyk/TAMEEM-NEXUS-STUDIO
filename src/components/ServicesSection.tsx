import React, { useState } from 'react';
import { ArrowUpRight, Check, Play, Layers, X } from 'lucide-react';
import {
  primaryServicesShowcase,
  unavailableServicesList,
} from '../data/studioData';
import { servicesDataFull, ServiceData } from '../data/servicesPricingData';
import {
  ActiveServiceKey,
  ServiceShowcase3D,
  WorkstationPreviewSelection,
} from './3d/ServiceShowcase3D';

interface ServicesSectionProps {
  activeServiceId?: ActiveServiceKey;
  onActiveServiceChange?: (id: ActiveServiceKey) => void;
  onOpenDemo: (service: ServiceData) => void;
  onOpenPricing: (service: ServiceData) => void;
  onStartEnquiryWithService: (serviceLabel: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  activeServiceId,
  onActiveServiceChange,
  onOpenDemo,
  onOpenPricing,
  onStartEnquiryWithService,
}) => {
  const [internalActive, setInternalActive] = useState<ActiveServiceKey>('web-dev');
  const [selectedPreview, setSelectedPreview] = useState<WorkstationPreviewSelection | null>(null);
  const currentId: ActiveServiceKey = activeServiceId ?? internalActive;

  const setCurrent = (id: ActiveServiceKey) => {
    setInternalActive(id);
    setSelectedPreview(null);
    onActiveServiceChange?.(id);
  };

  const activeService =
    primaryServicesShowcase.find((s) => s.id === currentId) || primaryServicesShowcase[0];
  const fullPricingRecord = servicesDataFull.find((s) => s.id === activeService.id);

  return (
    <section
      id="services"
      className="relative py-24 md:py-32 px-4 sm:px-6 md:px-12 bg-[#EAE3D8] text-[#171717] border-y border-[#171717]/10"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Editorial Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#171717]/12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-mono-code tracking-[0.2em] uppercase text-[#8A6F50]">
              Scene 06 · Studio Capabilities &amp; 3D Workstation
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#171717] leading-[1.06] tracking-tight">
              Interactive Engineering Across Four Disciplines.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#4A453E] leading-relaxed">
              Select a capability below—or click directly on any floating monitor, laptop, or device screen in the 3D workstation—to inspect deliverables and scope options.
            </p>
          </div>
        </div>

        {/* Main 3D Interactive Service Exhibition Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: 4 Interactive Service Selectors */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            {primaryServicesShowcase.map((service) => {
              const isSelected = service.id === currentId;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setCurrent(service.id as ActiveServiceKey)}
                  className={`text-left p-6 rounded-2xl transition-all duration-200 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A35] ${
                    isSelected
                      ? 'bg-[#171717] text-[#F5F1E9] border-[#171717]'
                      : 'bg-[#F5F1E9] text-[#171717] border-[#171717]/10 hover:border-[#B69A78]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`text-xs font-mono-code ${
                          isSelected ? 'text-[#F15A35]' : 'text-[#8A6F50]'
                        }`}
                      >
                        {service.number}
                      </span>
                      <h3 className="font-editorial text-2xl tracking-tight">
                        {service.title}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-mono-code whitespace-nowrap shrink-0 ${
                        isSelected ? 'text-[#B69A78]' : 'text-[#6E675E]'
                      }`}
                    >
                      {service.startingFrom}
                    </span>
                  </div>

                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      isSelected ? 'text-[#D6CFC4]' : 'text-[#57524A]'
                    }`}
                  >
                    {service.shortDescription}
                  </p>

                  <div
                    className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${
                      isSelected
                        ? 'border-[#F5F1E9]/12 text-[#F5F1E9]'
                        : 'border-[#171717]/8 text-[#6E675E]'
                    }`}
                  >
                    <span className="truncate">{service.visualLabel}</span>
                    <span className="inline-flex items-center gap-1 font-medium whitespace-nowrap shrink-0 ml-3">
                      {isSelected ? 'Viewing 3D Model' : 'Explore Service'}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Real-Time 3D Visual Viewport + Detail Spec Sheet */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl overflow-hidden border border-[#171717]/12 bg-[#F5F1E9]">
            {/* 3D Interactive Stage */}
            <div className="relative h-[340px] sm:h-[400px] lg:h-[440px] w-full bg-[#EAE3D8] border-b border-[#171717]/10">
              <ServiceShowcase3D
                activeService={currentId}
                onSelectPreview={(preview) => setSelectedPreview(preview)}
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between pointer-events-none text-xs font-mono-code text-[#57524A]">
                <span>
                  {activeService.number} · {activeService.title}
                </span>
                <span className="hidden sm:inline">Click 3D devices to bring forward</span>
              </div>
            </div>

            {selectedPreview && (
              <div className="px-6 py-3.5 bg-[#171717] text-[#F5F1E9] flex items-start justify-between gap-4 border-b border-[#171717]/10">
                <div>
                  <p className="text-[11px] font-mono-code uppercase tracking-wider text-[#F15A35]">
                    Focused 3D Preview · Demo Interface
                  </p>
                  <p className="text-sm font-medium mt-0.5">{selectedPreview.label}</p>
                  <p className="text-xs text-[#CFC6B8] mt-0.5">{selectedPreview.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPreview(null)}
                  aria-label="Clear focused 3D preview"
                  className="p-1.5 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Active Service Detailed Breakdown */}
            <div id={`service-detail-${activeService.id}`} className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono-code uppercase tracking-wider text-[#8A6F50]">
                      Selected Capability · {activeService.number}
                    </p>
                    <h3 className="font-editorial text-3xl text-[#171717] mt-1">
                      {activeService.title}
                    </h3>
                  </div>
                  <div className="text-xs font-mono-code text-[#57524A]">
                    {activeService.techStack.join(' · ')}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {activeService.deliverables.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#35322D]"
                    >
                      <Check className="w-4 h-4 text-[#F15A35] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Controls */}
              <div className="pt-5 border-t border-[#171717]/10 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartEnquiryWithService(activeService.title)}
                  className="px-5 py-2.5 rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Enquire About {activeService.title}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                {fullPricingRecord && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenPricing(fullPricingRecord)}
                      className="px-4 py-2.5 rounded-lg border border-[#171717]/20 text-[#171717] hover:border-[#171717] bg-transparent text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Layers className="w-4 h-4" />
                      <span>Scope &amp; Pricing</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenDemo(fullPricingRecord)}
                      className="px-4 py-2.5 rounded-lg text-[#4A453E] hover:text-[#171717] text-sm font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Interactive Preview</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Unavailable Services Strip — Clearly Labelled, Zero Purchase Affordance */}
        <div className="pt-10 border-t border-[#171717]/12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h3 className="font-editorial text-2xl text-[#171717]">
              Additional Disciplines
            </h3>
            <p className="text-xs font-mono-code tracking-wider uppercase text-[#756C60]">
              Not open for new bookings at this time
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {unavailableServicesList.map((item) => (
              <div
                key={item.id}
                aria-disabled="true"
                className="p-6 rounded-xl bg-[#F5F1E9]/65 border border-[#171717]/10 space-y-3 opacity-80"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h4 className="font-editorial text-xl text-[#3D3933]">
                    {item.title}
                  </h4>
                  <span className="text-[11px] font-mono-code tracking-wider uppercase text-[#756C60] whitespace-nowrap shrink-0">
                    CURRENTLY UNAVAILABLE
                  </span>
                </div>
                <p className="text-sm text-[#6B645A] leading-relaxed">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
