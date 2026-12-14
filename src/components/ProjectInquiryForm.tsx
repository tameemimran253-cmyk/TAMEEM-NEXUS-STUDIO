import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  Send,
  Loader2,
  AlertCircle,
  Layers,
  Clock,
  DollarSign,
  Globe,
  Briefcase,
  User,
  Mail,
  Phone,
  Link as LinkIcon,
  ShieldCheck,
  FileCode,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audio } from '../utils/audioSystem';
import { useAuth } from '../context/AuthContext';

export interface ProjectInquiryFormProps {
  onSuccessClose?: () => void;
  isModal?: boolean;
  defaultService?: string;
}

const PROJECT_TYPES = [
  'Website',
  'Web Application',
  'Mobile Application',
  'E-commerce',
  'AI Application',
  'AI Agent',
  'Software Automation',
  'Custom Software',
  'UI/UX Design',
  '3D Website / Experience',
  'Other',
];

const BUDGET_RANGES = [
  'Under $500',
  '$500 – $1,000',
  '$1,000 – $2,500',
  '$2,500 – $5,000',
  '$5,000+',
  'Not decided yet',
];

const TIMELINES = [
  'ASAP',
  '1–2 weeks',
  '1 month',
  '1–3 months',
  'Flexible',
];

const SERVICES_LIST = [
  'Design',
  'Frontend Development',
  'Backend Development',
  'Database',
  'AI Integration',
  'API Integration',
  'Automation',
  'Authentication',
  'Payment Integration',
  'Deployment',
  'Maintenance',
];

export const ProjectInquiryForm: React.FC<ProjectInquiryFormProps> = ({
  onSuccessClose,
  isModal = false,
  defaultService,
}) => {
  const { user } = useAuth();

  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
    country: '',
    projectType: defaultService || 'Web Application',
    description: '',
    budget: '$1,000 – $2,500',
    timeline: '1–2 weeks',
    services: ['Frontend Development', 'Design'] as string[],
    additionalRequirements: '',
    referenceUrl: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<'preparing' | 'sending' | null>(null);
  const [submittedProjectId, setSubmittedProjectId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Sync if user logs in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        company: prev.company || user.company || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const validateStep = (currentStep: number): boolean => {
    const errs: Record<string, string> = {};

    if (currentStep === 1) {
      if (!formData.fullName.trim()) {
        errs.fullName = 'Full name is required';
      } else if (formData.fullName.trim().length < 2) {
        errs.fullName = 'Name must be at least 2 characters';
      }

      if (!formData.email.trim()) {
        errs.email = 'Email address is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        errs.email = 'Please enter a valid email address';
      }
    }

    if (currentStep === 2) {
      if (!formData.projectType) {
        errs.projectType = 'Please select a project type';
      }
      if (!formData.description.trim()) {
        errs.description = 'Please describe your project idea and goals';
      } else if (formData.description.trim().length < 10) {
        errs.description = 'Please provide at least 10 characters so we can evaluate properly';
      }
    }

    if (currentStep === 4) {
      if (formData.referenceUrl && formData.referenceUrl.trim()) {
        try {
          const testUrl = formData.referenceUrl.startsWith('http')
            ? formData.referenceUrl
            : `https://${formData.referenceUrl}`;
          new URL(testUrl);
        } catch {
          errs.referenceUrl = 'Please enter a valid URL (e.g. https://example.com)';
        }
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      audio.playClick();
      setStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    audio.playClick();
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const toggleService = (service: string) => {
    audio.playClick();
    setFormData((prev) => {
      const exists = prev.services.includes(service);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((s) => s !== service)
          : [...prev.services, service],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(4)) {
      return;
    }

    setIsSubmitting(true);
    setApiError(null);
    audio.playClick();

    try {
      // Phase 1: Preparing brief
      setLoadingPhase('preparing');
      await new Promise((r) => setTimeout(r, 600));

      // Phase 2: Sending project details
      setLoadingPhase('sending');

      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          company: formData.company.trim(),
          country: formData.country.trim(),
          projectType: formData.projectType,
          description: formData.description.trim(),
          budget: formData.budget,
          timeline: formData.timeline,
          services: formData.services,
          additionalRequirements: formData.additionalRequirements.trim(),
          referenceUrl: formData.referenceUrl.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to transmit project inquiry');
      }

      setSubmittedProjectId(data.projectId || `TNS-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      audio.playSuccess();

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#a855f7', '#38bdf8', '#c084fc', '#ffffff'],
        });
      } catch {
        // Fallback
      }
    } catch (err: any) {
      console.error('[ProjectInquiryForm] Submission error:', err);
      setApiError(err?.message || 'A network error occurred. Please try again or reach out to tameemimran253@gmail.com.');
    } finally {
      setIsSubmitting(false);
      setLoadingPhase(null);
    }
  };

  const handleCopyProjectId = () => {
    if (submittedProjectId) {
      navigator.clipboard.writeText(submittedProjectId);
      setCopiedId(true);
      audio.playClick();
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleReset = () => {
    audio.playClick();
    setSubmittedProjectId(null);
    setStep(1);
    setFormData({
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      company: user?.company || '',
      country: '',
      projectType: 'Web Application',
      description: '',
      budget: '$1,000 – $2,500',
      timeline: '1–2 weeks',
      services: ['Frontend Development', 'Design'],
      additionalRequirements: '',
      referenceUrl: '',
    });
  };

  // ====================================================
  // RENDER: SUCCESS SCREEN
  // ====================================================
  if (submittedProjectId) {
    return (
      <div className="py-12 md:py-16 text-center space-y-8 animate-in fade-in zoom-in-95 duration-500 max-w-2xl mx-auto px-4">
        {/* Animated Icon Check */}
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 rounded-full bg-purple-500/20 blur-xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-b from-purple-500/20 to-purple-900/40 border border-purple-500/40 flex items-center justify-center text-purple-300 shadow-[0_0_50px_rgba(168,85,247,0.3)]">
            <CheckCircle2 className="w-10 h-10 animate-bounce" />
          </div>
        </div>

        {/* Headings */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-[11px] font-mono-code text-purple-300 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TRANSMISSION CONFIRMED</span>
          </div>

          <h2 className="text-3xl md:text-5xl font-cinzel font-light text-white tracking-wide">
            LET'S BUILD SOMETHING EXTRAORDINARY.
          </h2>

          <p className="text-sm md:text-base text-neutral-300 max-w-xl mx-auto font-light leading-relaxed">
            Your project brief has been received successfully. Our team will review your requirements and get back to you.
          </p>
        </div>

        {/* Project Reference Badge */}
        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl max-w-md mx-auto space-y-2">
          <span className="text-[10px] font-mono-code text-purple-400 uppercase tracking-widest block">
            PROJECT REFERENCE NUMBER
          </span>
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl md:text-3xl font-mono-code font-bold text-white tracking-widest">
              {submittedProjectId}
            </span>
            <button
              onClick={handleCopyProjectId}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white transition-all cursor-pointer"
              title="Copy Project ID"
            >
              {copiedId ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-neutral-400 pt-1">
            A confirmation transmission has also been routed to <strong className="text-purple-300">{formData.email}</strong>.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          {onSuccessClose && (
            <button
              onClick={() => {
                audio.playClick();
                onSuccessClose();
              }}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-black font-syne font-bold text-xs uppercase tracking-widest hover:bg-purple-300 transition-all cursor-pointer shadow-lg shadow-white/10"
            >
              BACK TO HOME
            </button>
          )}
          <button
            onClick={handleReset}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/5 border border-white/10 text-neutral-300 font-syne font-bold text-xs uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all cursor-pointer"
          >
            SUBMIT ANOTHER PROJECT
          </button>
        </div>
      </div>
    );
  }

  // ====================================================
  // RENDER: LOADING STATE MODAL OVERLAY
  // ====================================================
  if (isSubmitting) {
    return (
      <div className="py-20 text-center space-y-6 max-w-md mx-auto animate-in fade-in duration-300">
        <div className="relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
          <div className="absolute inset-2 rounded-full border-2 border-blue-500/20 border-b-blue-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          <div className="w-full h-full flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-cinzel text-white">
            {loadingPhase === 'preparing'
              ? 'Preparing your project brief...'
              : 'Sending your project details...'}
          </h3>
          <p className="text-xs font-mono-code text-neutral-400">
            Establishing secure transmission via Tameem Nexus Automation Architecture
          </p>
        </div>

        <div className="w-48 h-1 mx-auto rounded-full bg-white/10 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 animate-[shimmer_1.5s_infinite]" />
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${isModal ? '' : 'max-w-4xl mx-auto'}`}>
      {/* SECTION HEADER */}
      <div className="text-center space-y-3 mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-mono-code text-purple-300 uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>DIRECT PROJECT INQUIRY</span>
        </div>

        <h2 className="text-3xl md:text-5xl lg:text-6xl font-cinzel font-light text-white tracking-wide">
          LET'S BUILD SOMETHING EXTRAORDINARY
        </h2>

        <p className="text-sm md:text-base text-neutral-300 max-w-2xl mx-auto font-light leading-relaxed">
          Tell us about your idea, and we'll turn it into a powerful digital experience.
        </p>
      </div>

      {/* STEP PROGRESS INDICATOR */}
      <div className="mb-10 max-w-2xl mx-auto">
        <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono-code tracking-wider uppercase mb-3">
          <span className={step >= 1 ? 'text-purple-300 font-bold' : 'text-neutral-500'}>
            1. Client Info
          </span>
          <span className={step >= 2 ? 'text-purple-300 font-bold' : 'text-neutral-500'}>
            2. Project Info
          </span>
          <span className={step >= 3 ? 'text-purple-300 font-bold' : 'text-neutral-500'}>
            3. Requirements
          </span>
          <span className={step >= 4 ? 'text-purple-300 font-bold' : 'text-neutral-500'}>
            4. Final Details
          </span>
        </div>

        {/* Progress Track */}
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden p-0.5">
          <div
            className="h-full bg-gradient-to-r from-purple-500 via-purple-400 to-blue-400 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* ERROR ALERT */}
      {apiError && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Transmission Alert:</span> {apiError}
          </div>
        </div>
      )}

      {/* FORM CONTAINER */}
      <form
        onSubmit={handleSubmit}
        className="p-6 md:p-10 rounded-3xl bg-[#09090e]/80 border border-white/10 backdrop-blur-2xl shadow-[0_0_80px_rgba(0,0,0,0.8)] relative"
      >
        <AnimatePresence mode="wait">
          {/* ====================================================
              STEP 1: CLIENT INFORMATION
              ==================================================== */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-white/10 pb-4">
                <span className="text-xs font-mono-code text-purple-400 tracking-widest uppercase block">
                  STEP 01 / 04
                </span>
                <h3 className="text-2xl font-cinzel text-white">Client Information</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Introduce yourself so our team can address you directly.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full Name */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-purple-400" />
                    Full Name <span className="text-purple-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Alex Morgan"
                    className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${
                      errors.fullName ? 'border-red-500' : 'border-white/10'
                    } text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans`}
                  />
                  {errors.fullName && <p className="text-[11px] text-red-400 font-mono-code">{errors.fullName}</p>}
                </div>

                {/* Email Address */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-purple-400" />
                    Email Address <span className="text-purple-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="alex@organization.com"
                    className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${
                      errors.email ? 'border-red-500' : 'border-white/10'
                    } text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans`}
                  />
                  {errors.email && <p className="text-[11px] text-red-400 font-mono-code">{errors.email}</p>}
                </div>

                {/* Phone Number */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-purple-400" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000 or +91 ..."
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans"
                  />
                </div>

                {/* Company / Brand */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                    Company / Brand Name
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Nexus Corp / Independent"
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans"
                  />
                </div>

                {/* Country */}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-purple-400" />
                    Country
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="United States, India, United Kingdom, UAE, etc."
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* ====================================================
              STEP 2: PROJECT INFORMATION
              ==================================================== */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-white/10 pb-4">
                <span className="text-xs font-mono-code text-purple-400 tracking-widest uppercase block">
                  STEP 02 / 04
                </span>
                <h3 className="text-2xl font-cinzel text-white">Project Information</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Define what you want to build and the primary goals of your vision.
                </p>
              </div>

              {/* Project Type Dropdown */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  Project Type <span className="text-purple-400">*</span>
                </label>
                <div className="relative">
                  <select
                    value={formData.projectType}
                    onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#12121c] border border-white/15 text-white focus:outline-none focus:border-purple-500 transition-colors text-sm appearance-none cursor-pointer"
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-[#09090e] text-white">
                        {type}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400 text-xs">
                    ▼
                  </div>
                </div>
                {errors.projectType && (
                  <p className="text-[11px] text-red-400 font-mono-code">{errors.projectType}</p>
                )}
              </div>

              {/* Project Description */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                  <FileCode className="w-3.5 h-3.5 text-purple-400" />
                  Project Description <span className="text-purple-400">*</span>
                </label>
                <textarea
                  rows={6}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell us about your project, idea, goals, and what you want to build. Any key features, target audience, or specific integrations?"
                  className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${
                    errors.description ? 'border-red-500' : 'border-white/10'
                  } text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans leading-relaxed`}
                />
                <div className="flex justify-between items-center text-[10px] font-mono-code text-neutral-500">
                  <span>Minimum 10 characters</span>
                  <span>{formData.description.length} / 5000</span>
                </div>
                {errors.description && (
                  <p className="text-[11px] text-red-400 font-mono-code">{errors.description}</p>
                )}
              </div>
            </motion.div>
          )}

          {/* ====================================================
              STEP 3: PROJECT REQUIREMENTS
              ==================================================== */}
          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-white/10 pb-4">
                <span className="text-xs font-mono-code text-purple-400 tracking-widest uppercase block">
                  STEP 03 / 04
                </span>
                <h3 className="text-2xl font-cinzel text-white">Project Requirements</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Specify your anticipated investment range, delivery timeline, and technical capabilities.
                </p>
              </div>

              {/* Budget Range Selection */}
              <div className="space-y-3">
                <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                  <DollarSign className="w-3.5 h-3.5 text-purple-400" />
                  Budget Range
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {BUDGET_RANGES.map((b) => {
                    const isSelected = formData.budget === b;
                    return (
                      <button
                        type="button"
                        key={b}
                        onClick={() => {
                          audio.playClick();
                          setFormData({ ...formData, budget: b });
                        }}
                        className={`px-3.5 py-3 rounded-xl text-xs font-mono-code text-left transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-purple-500/20 border-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.2)]'
                            : 'bg-white/[0.02] border-white/10 text-neutral-400 hover:border-white/20 hover:text-neutral-200'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Expected Timeline Selection */}
              <div className="space-y-3">
                <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  Expected Timeline
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {TIMELINES.map((t) => {
                    const isSelected = formData.timeline === t;
                    return (
                      <button
                        type="button"
                        key={t}
                        onClick={() => {
                          audio.playClick();
                          setFormData({ ...formData, timeline: t });
                        }}
                        className={`px-3.5 py-3 rounded-xl text-xs font-mono-code text-left transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-blue-500/20 border-blue-400 text-white shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                            : 'bg-white/[0.02] border-white/10 text-neutral-400 hover:border-white/20 hover:text-neutral-200'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Required Services (Multi-select Chips) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    Required Services (Select all that apply)
                  </label>
                  <span className="text-[10px] font-mono-code text-neutral-400">
                    {formData.services.length} selected
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SERVICES_LIST.map((srv) => {
                    const isSelected = formData.services.includes(srv);
                    return (
                      <button
                        type="button"
                        key={srv}
                        onClick={() => toggleService(srv)}
                        className={`px-3.5 py-2 rounded-full text-xs font-mono-code transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-purple-600/30 border-purple-400 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.25)]'
                            : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-purple-300' : 'bg-neutral-600'}`} />
                        <span>{srv}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* ====================================================
              STEP 4: FINAL DETAILS & REVIEW
              ==================================================== */}
          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-white/10 pb-4">
                <span className="text-xs font-mono-code text-purple-400 tracking-widest uppercase block">
                  STEP 04 / 04
                </span>
                <h3 className="text-2xl font-cinzel text-white">Final Details & Launch</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Add optional references and review your brief before transmission to studio founder.
                </p>
              </div>

              {/* Optional Reference URL */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase flex items-center gap-2">
                  <LinkIcon className="w-3.5 h-3.5 text-purple-400" />
                  Optional Project / Reference URL
                </label>
                <input
                  type="text"
                  value={formData.referenceUrl}
                  onChange={(e) => setFormData({ ...formData, referenceUrl: e.target.value })}
                  placeholder="https://yourcurrentsite.com, Figma link, or competitor reference"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans"
                />
                {errors.referenceUrl && (
                  <p className="text-[11px] text-red-400 font-mono-code">{errors.referenceUrl}</p>
                )}
              </div>

              {/* Additional Requirements Textarea */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono-code tracking-wider text-neutral-300 uppercase">
                  Additional Requirements ("Anything else we should know?")
                </label>
                <textarea
                  rows={3}
                  value={formData.additionalRequirements}
                  onChange={(e) => setFormData({ ...formData, additionalRequirements: e.target.value })}
                  placeholder="Any specific architectural preferences, security protocols, or hard launch deadlines..."
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500 transition-colors text-sm font-sans leading-relaxed"
                />
              </div>

              {/* Project Brief Summary Box */}
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3 text-xs font-mono-code">
                <div className="flex items-center justify-between text-neutral-400 border-b border-white/5 pb-2">
                  <span className="text-[10px] text-purple-400 tracking-widest uppercase">
                    BRIEF SUMMARY
                  </span>
                  <span>4/4 STEPS READY</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-neutral-300">
                  <div>
                    <span className="text-neutral-500 block text-[10px]">CLIENT:</span>
                    <span className="font-semibold text-white">{formData.fullName}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[10px]">EMAIL:</span>
                    <span className="text-purple-300 truncate block">{formData.email}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[10px]">TYPE:</span>
                    <span className="text-white">{formData.projectType}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[10px]">BUDGET:</span>
                    <span className="text-white">{formData.budget}</span>
                  </div>
                </div>
              </div>

              {/* Security & Reassurance Tag */}
              <div className="flex items-center gap-2 text-[11px] font-mono-code text-neutral-400 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Your brief is encrypted and sent directly to Mohammad Tameem Imran (tameemimran253@gmail.com).
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* BOTTOM NAVIGATION BUTTONS */}
        <div className="flex items-center justify-between gap-4 pt-8 mt-8 border-t border-white/10">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-6 py-3 rounded-full border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-mono-code uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>BACK</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-8 py-3.5 rounded-full bg-white text-black font-syne font-bold text-xs uppercase tracking-widest hover:bg-purple-400 hover:text-white transition-all transform hover:scale-105 flex items-center gap-2 cursor-pointer shadow-[0_0_25px_rgba(255,255,255,0.2)]"
            >
              <span>CONTINUE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-10 py-4 rounded-full bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 text-white font-syne font-bold text-xs uppercase tracking-widest hover:opacity-95 transition-all transform hover:scale-105 flex items-center gap-2 cursor-pointer shadow-[0_0_35px_rgba(168,85,247,0.4)] disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>START THE PROJECT</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
