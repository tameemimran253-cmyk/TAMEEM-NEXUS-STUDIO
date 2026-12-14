import React, { useState, useEffect } from 'react';
import {
  Mail,
  Phone,
  MessageCircle,
  Copy,
  Check,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { studioInfo } from '../data/studioData';
import { useAuth } from '../context/AuthContext';

interface ContactSectionProps {
  preselectedProjectType?: string;
}

const PROJECT_TYPES = [
  'Web Development',
  'App Development',
  'Software Automation',
  'AI Agent Services',
  'Custom Full-Stack Software',
];

const BUDGET_RANGES = [
  'Under ₹30,000',
  '₹30,000 – ₹75,000',
  '₹75,000 – ₹1,60,000',
  '₹1,60,000 – ₹3,50,000',
  '₹3,50,000+ / Custom Scope',
  'Not decided yet',
];

const TIMELINES = [
  'Urgent (1–2 Weeks)',
  'Standard (2–4 Weeks)',
  'Structured Build (1–2 Months)',
  'Long-Term Roadmap (3+ Months)',
  'Flexible',
];

interface SubmissionRecord {
  projectId: string;
  emailDelivered: boolean;
  fullName: string;
  projectType: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  preselectedProjectType,
}) => {
  const { user } = useAuth();
  const [copiedType, setCopiedType] = useState<'whatsapp' | 'phone' | 'email' | null>(null);

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    projectType: preselectedProjectType || 'Web Development',
    budget: '₹30,000 – ₹75,000',
    timeline: 'Standard (2–4 Weeks)',
    description: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submissionRecord, setSubmissionRecord] = useState<SubmissionRecord | null>(null);

  useEffect(() => {
    if (preselectedProjectType) {
      setFormData((prev) => ({ ...prev, projectType: preselectedProjectType }));
    }
  }, [preselectedProjectType]);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const copyToClipboard = (text: string, type: 'whatsapp' | 'phone' | 'email') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (formData.fullName.trim().length < 2) {
      setErrorMessage('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (formData.description.trim().length < 10) {
      setErrorMessage('Please describe your project requirements (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          projectType: formData.projectType,
          budget: formData.budget,
          timeline: formData.timeline,
          description: formData.description.trim(),
          services: [formData.projectType],
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'The enquiry server did not return a valid response. Please contact the studio directly via WhatsApp, phone, or email.'
        );
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || 'Could not record your project enquiry. Please try again.'
        );
      }

      setSubmissionRecord({
        projectId: data.projectId,
        emailDelivered: Boolean(data.emailDelivered),
        fullName: formData.fullName.trim(),
        projectType: formData.projectType,
      });

      setFormData((prev) => ({ ...prev, description: '' }));
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'Unable to reach the enquiry backend right now. Please contact us directly using the phone, WhatsApp, or email channels.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-24 md:py-32 px-6 md:px-12 bg-[#EAE3D8] text-[#171717]"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#171717]/12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-mono-code tracking-[0.2em] uppercase text-[#8A6F50]">
              Contact &amp; Project Enquiry
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#171717] leading-[1.06] tracking-tight">
              Start a Conversation With the Studio.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#4A453E] leading-relaxed">
              Submit your project brief directly to our studio enquiry system, or connect immediately with founder {studioInfo.founder} by WhatsApp, phone, or email.
            </p>
          </div>
        </div>

        {/* Main 2-Column Split: Direct Channels + Project Enquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct Studio Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#171717] text-[#F5F1E9] space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono-code uppercase tracking-wider text-[#B69A78]">
                  Direct Studio Desk
                </p>
                <h3 className="font-editorial text-3xl text-[#F5F1E9]">
                  {studioInfo.founder}
                </h3>
                <p className="text-sm text-[#BDB5A9] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#F15A35] shrink-0" />
                  <span>{studioInfo.location}</span>
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#F5F1E9]/12">
                {/* WhatsApp */}
                <div className="p-4 rounded-xl bg-[#0B0B0B] border border-[#F5F1E9]/10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-mono-code uppercase tracking-wider text-[#B69A78]">
                      WhatsApp
                    </span>
                    <a
                      href={`${studioInfo.whatsappUrl}?text=${encodeURIComponent(
                        "Hello Mohammad Tameem, I'd like to discuss a project with Tameem Nexus Studio."
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-mono-code text-[#F5F1E9] hover:text-[#F15A35] transition-colors inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4 text-[#F15A35] shrink-0" />
                      <span>{studioInfo.whatsappNumber}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(studioInfo.whatsappNumber, 'whatsapp')}
                    aria-label="Copy WhatsApp number"
                    className="p-2 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedType === 'whatsapp' ? (
                      <Check className="w-4 h-4 text-[#F15A35]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Phone */}
                <div className="p-4 rounded-xl bg-[#0B0B0B] border border-[#F5F1E9]/10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-mono-code uppercase tracking-wider text-[#B69A78]">
                      Phone Call
                    </span>
                    <a
                      href={`tel:${studioInfo.phoneRaw}`}
                      className="text-base font-mono-code text-[#F5F1E9] hover:text-[#F15A35] transition-colors inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-4 h-4 text-[#B69A78] shrink-0" />
                      <span>{studioInfo.phoneNumber}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(studioInfo.phoneNumber, 'phone')}
                    aria-label="Copy phone number"
                    className="p-2 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedType === 'phone' ? (
                      <Check className="w-4 h-4 text-[#F15A35]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Email */}
                <div className="p-4 rounded-xl bg-[#0B0B0B] border border-[#F5F1E9]/10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-mono-code uppercase tracking-wider text-[#B69A78]">
                      Email
                    </span>
                    <a
                      href={`mailto:${studioInfo.email}?subject=${encodeURIComponent(
                        'Project Enquiry — Tameem Nexus Studio'
                      )}`}
                      className="text-sm font-mono-code text-[#F5F1E9] hover:text-[#F15A35] transition-colors inline-flex items-center gap-1.5 truncate max-w-full"
                    >
                      <Mail className="w-4 h-4 text-[#B69A78] shrink-0" />
                      <span className="truncate">{studioInfo.email}</span>
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(studioInfo.email, 'email')}
                    aria-label="Copy email address"
                    className="p-2 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedType === 'email' ? (
                      <Check className="w-4 h-4 text-[#F15A35]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Backend-Connected Project Enquiry Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 rounded-2xl bg-[#F5F1E9] border border-[#171717]/12">
            {submissionRecord ? (
              <div className="py-6 space-y-6">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="w-7 h-7 text-[#F15A35] shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p className="text-xs font-mono-code uppercase tracking-wider text-[#8A6F50]">
                      Enquiry Recorded · Reference {submissionRecord.projectId}
                    </p>
                    <h3 className="font-editorial text-3xl text-[#171717]">
                      Your Project Brief Is Saved.
                    </h3>
                    <p className="text-sm text-[#4A453E] leading-relaxed">
                      Thank you, {submissionRecord.fullName}. Your enquiry for{' '}
                      <span className="font-semibold text-[#171717]">
                        {submissionRecord.projectType}
                      </span>{' '}
                      has been persisted to the Tameem Nexus Studio database under reference{' '}
                      <span className="font-mono-code font-medium text-[#171717]">
                        {submissionRecord.projectId}
                      </span>
                      .
                    </p>
                    <p className="text-xs text-[#6B645A] leading-relaxed pt-1">
                      {submissionRecord.emailDelivered
                        ? 'An outbound email notification was also dispatched through our mail server.'
                        : 'Note: Automated outbound SMTP email is not configured in this environment, so no automated confirmation email was sent. For immediate live discussion, you can also send your reference ID via WhatsApp or direct email.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#171717]/10">
                  <a
                    href={`${studioInfo.whatsappUrl}?text=${encodeURIComponent(
                      `Hello Mohammad Tameem, I submitted project enquiry ${submissionRecord.projectId} (${submissionRecord.projectType}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] text-sm font-medium transition-colors inline-flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Share Reference on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmissionRecord(null)}
                    className="px-5 py-2.5 rounded-lg border border-[#171717]/20 text-[#171717] hover:border-[#171717] text-sm font-medium transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="space-y-1">
                  <h3 className="font-editorial text-3xl text-[#171717]">
                    Project Enquiry Form
                  </h3>
                  <p className="text-sm text-[#57524A]">
                    Submitted briefs are stored directly in our backend studio dashboard.
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-[#F15A35]/10 border border-[#F15A35]/35 text-sm text-[#8F2811] flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-[#F15A35] shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-medium text-[#35322D]"
                    >
                      Name *
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      placeholder="Your full name"
                      className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-[#171717] placeholder-[#8A8277] focus:outline-none focus:border-[#F15A35] transition-colors text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="enquiry-email"
                      className="block text-xs font-medium text-[#35322D]"
                    >
                      Email *
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-[#171717] placeholder-[#8A8277] focus:outline-none focus:border-[#F15A35] transition-colors text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="enquiry-type"
                      className="block text-xs font-medium text-[#35322D]"
                    >
                      Project Type *
                    </label>
                    <select
                      id="enquiry-type"
                      value={formData.projectType}
                      onChange={(e) =>
                        setFormData({ ...formData, projectType: e.target.value })
                      }
                      className="w-full px-3.5 py-3 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-[#171717] focus:outline-none focus:border-[#F15A35] transition-colors text-sm"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="enquiry-budget"
                      className="block text-xs font-medium text-[#35322D]"
                    >
                      Budget
                    </label>
                    <select
                      id="enquiry-budget"
                      value={formData.budget}
                      onChange={(e) =>
                        setFormData({ ...formData, budget: e.target.value })
                      }
                      className="w-full px-3.5 py-3 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-[#171717] focus:outline-none focus:border-[#F15A35] transition-colors text-sm"
                    >
                      {BUDGET_RANGES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="enquiry-timeline"
                      className="block text-xs font-medium text-[#35322D]"
                    >
                      Timeline
                    </label>
                    <select
                      id="enquiry-timeline"
                      value={formData.timeline}
                      onChange={(e) =>
                        setFormData({ ...formData, timeline: e.target.value })
                      }
                      className="w-full px-3.5 py-3 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-[#171717] focus:outline-none focus:border-[#F15A35] transition-colors text-sm"
                    >
                      {TIMELINES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-description"
                    className="block text-xs font-medium text-[#35322D]"
                  >
                    Project Description *
                  </label>
                  <textarea
                    id="enquiry-description"
                    rows={4}
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Outline what you want to build, key features, integrations, and goals..."
                    className="w-full px-4 py-3 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-[#171717] placeholder-[#8A8277] focus:outline-none focus:border-[#F15A35] transition-colors text-sm resize-y"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-[#6B645A]">
                    Records directly via <span className="font-mono-code">/api/inquiries</span>
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-7 py-3 rounded-lg bg-[#F15A35] text-[#FFFFFF] hover:bg-[#171717] disabled:opacity-60 text-sm font-medium transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{isSubmitting ? 'Submitting Enquiry...' : 'Submit Project Enquiry'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
