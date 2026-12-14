import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { studioInfo } from '../data/studioData';
import { useAuth } from '../context/AuthContext';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  defaultTier?: {
    name: string;
    price: string;
  };
}

const SERVICE_LABEL_MAP: Record<string, string> = {
  'web-dev': 'Web Development',
  'app-dev': 'App Development',
  automation: 'Software Automation',
  'ai-solutions': 'AI Agent Services',
  'ui-ux': 'Web Development',
};

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  defaultService,
  defaultTier,
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    projectType: SERVICE_LABEL_MAP[defaultService || ''] || defaultService || 'Web Development',
    budget: defaultTier ? defaultTier.price : '₹30,000 – ₹75,000',
    timeline: 'Standard (2–4 Weeks)',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{ projectId: string; emailDelivered: boolean } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setResult(null);
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user?.name || '',
        email: prev.email || user?.email || '',
        projectType:
          SERVICE_LABEL_MAP[defaultService || ''] || defaultService || prev.projectType,
        budget: defaultTier ? defaultTier.price : prev.budget,
        description: defaultTier
          ? `Interested in the ${defaultTier.name} scope (${defaultTier.price}). `
          : prev.description,
      }));
    }
  }, [isOpen, defaultService, defaultTier, user]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (formData.fullName.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (formData.description.trim().length < 10) {
      setErrorMsg('Please enter a short project description (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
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
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        throw new Error('Server returned an unexpected response. Please reach us directly.');
      }
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not save enquiry.');
      }
      setResult({
        projectId: data.projectId,
        emailDelivered: Boolean(data.emailDelivered),
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit enquiry right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#0B0B0B]/75 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-[#F5F1E9] text-[#171717] border border-[#171717]/15 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 sm:px-8 py-4 bg-[#EAE3D8] border-b border-[#171717]/10">
          <span className="text-xs font-mono-code uppercase tracking-wider text-[#8A6F50]">
            Tameem Nexus Studio · Project Enquiry
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[#4A453E] hover:text-[#171717] hover:bg-[#171717]/8 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 max-h-[82vh] overflow-y-auto">
          {result ? (
            <div className="py-6 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#F15A35] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-xs font-mono-code uppercase tracking-wider text-[#8A6F50]">
                    Reference · {result.projectId}
                  </p>
                  <h3 className="font-editorial text-3xl text-[#171717]">
                    Enquiry Saved to Studio Database.
                  </h3>
                  <p className="text-sm text-[#4A453E] leading-relaxed">
                    {result.emailDelivered
                      ? 'Your project brief has been saved and an email notification was sent.'
                      : 'Your project brief has been saved in the studio database. Automated email delivery is not configured on this server; you can also message us directly below.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`${studioInfo.whatsappUrl}?text=${encodeURIComponent(
                    `Hello Mohammad Tameem, I submitted project enquiry ${result.projectId}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] text-sm font-medium transition-colors"
                >
                  WhatsApp {studioInfo.whatsappNumber}
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-lg border border-[#171717]/20 text-[#171717] text-sm font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <h2 id="contact-modal-title" className="font-editorial text-3xl text-[#171717]">
                  Start a Project
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono-code text-[#57524A]">
                  <a
                    href={studioInfo.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#F15A35]"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#F15A35]" />
                    <span>WhatsApp {studioInfo.whatsappNumber}</span>
                  </a>
                  <a
                    href={`tel:${studioInfo.phoneRaw}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#F15A35]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{studioInfo.phoneNumber}</span>
                  </a>
                  <a
                    href={`mailto:${studioInfo.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-[#F15A35]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{studioInfo.email}</span>
                  </a>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#F15A35]/10 border border-[#F15A35]/35 text-xs text-[#8F2811] flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-[#F15A35] shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#35322D]">Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#F15A35]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#35322D]">Email *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@domain.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#F15A35]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#35322D]">Project Type</label>
                    <select
                      value={formData.projectType}
                      onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#F15A35]"
                    >
                      <option value="Web Development">Web Development</option>
                      <option value="App Development">App Development</option>
                      <option value="Software Automation">Software Automation</option>
                      <option value="AI Agent Services">AI Agent Services</option>
                      <option value="Custom Full-Stack Software">Custom Software</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#35322D]">Budget</label>
                    <input
                      type="text"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#F15A35]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#35322D]">Timeline</label>
                    <select
                      value={formData.timeline}
                      onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#F15A35]"
                    >
                      <option value="Urgent (1–2 Weeks)">Urgent (1–2 Weeks)</option>
                      <option value="Standard (2–4 Weeks)">Standard (2–4 Weeks)</option>
                      <option value="1–2 Months">1–2 Months</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#35322D]">Project Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Briefly describe your goals, deliverables, and timeline..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#F15A35]"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-lg bg-[#F15A35] text-[#FFFFFF] hover:bg-[#171717] disabled:opacity-60 text-sm font-medium transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
