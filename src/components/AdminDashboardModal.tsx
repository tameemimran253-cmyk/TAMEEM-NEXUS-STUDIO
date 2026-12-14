import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Users,
  Activity,
  FileText,
  Shield,
  RefreshCw,
  CheckCircle2,
  Clock,
  Mail,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Phone,
  Building,
  Globe,
  DollarSign,
  Calendar,
  Send,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { audio } from '../utils/audioSystem';

interface AdminStats {
  totalUsers: number;
  newUsers24h: number;
  logins24h: number;
  totalLeads: number;
  newLeads: number;
  activeProjects: number;
  totalInquiries?: number;
  newInquiries?: number;
  reviewingInquiries?: number;
  contactedInquiries?: number;
  completedInquiries?: number;
}

interface InquiryItem {
  id: string;
  projectId: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  projectType: string;
  description: string;
  budget: string;
  timeline: string;
  services: string[];
  additionalRequirements?: string;
  referenceUrl?: string;
  createdAt: string;
  status: 'NEW' | 'REVIEWING' | 'CONTACTED' | 'COMPLETED';
  emailDeliveryStatus?: string;
  emailError?: string;
}

interface AuthEventItem {
  id: string;
  eventType: string;
  provider: string;
  email: string;
  name: string;
  timestamp: string;
  isNewUser: boolean;
  requestedPage: string;
}

export const AdminDashboardModal: React.FC = () => {
  const { adminModalOpen, setAdminModalOpen, token } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'inquiries' | 'users' | 'logs'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [authEvents, setAuthEvents] = useState<AuthEventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'NEW' | 'REVIEWING' | 'CONTACTED' | 'COMPLETED'>('ALL');
  const [expandedInquiryId, setExpandedInquiryId] = useState<string | null>(null);

  const fetchAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [statsRes, inqRes, usersRes, eventsRes] = await Promise.all([
        fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/inquiries', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/auth-events', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (statsRes.ok) setStats((await statsRes.json()).stats);
      if (inqRes.ok) {
        const inqData = await inqRes.json();
        setInquiries(inqData.inquiries || []);
      }
      if (usersRes.ok) setUsersList((await usersRes.json()).users || []);
      if (eventsRes.ok) setAuthEvents((await eventsRes.json()).events || []);
    } catch (err) {
      console.error('[Admin] Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminModalOpen) {
      fetchAdminData();
    }
  }, [adminModalOpen]);

  const updateInquiryStatus = async (inquiryId: string, newStatus: InquiryItem['status']) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/inquiries/${inquiryId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((inq) => (inq.id === inquiryId || inq.projectId === inquiryId ? { ...inq, status: newStatus } : inq))
        );
        audio.playSuccess();
      }
    } catch (err) {
      console.error('[Admin] Error updating inquiry status:', err);
    }
  };

  if (!adminModalOpen) return null;

  const filteredInquiries = inquiries.filter((inq) => {
    if (statusFilter === 'ALL') return true;
    return inq.status === statusFilter;
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-6xl max-h-[90vh] bg-[#09090e] border border-white/10 rounded-3xl shadow-[0_0_100px_rgba(168,85,247,0.3)] flex flex-col overflow-hidden text-white"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 md:p-6 border-b border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg md:text-xl font-cinzel font-bold tracking-wide text-white">
                  TAMEEM NEXUS COMMAND CENTER
                </h2>
                <p className="text-[11px] font-mono-code text-neutral-400">
                  Direct Founder Portal • tameemimran253@gmail.com
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  audio.playClick();
                  fetchAdminData();
                }}
                disabled={loading}
                className="p-2 rounded-xl border border-white/10 hover:bg-white/5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                title="Refresh Metrics"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-400' : ''}`} />
              </button>

              <button
                onClick={() => {
                  audio.playClick();
                  setAdminModalOpen(false);
                }}
                className="p-2 rounded-xl border border-white/10 hover:bg-white/5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 px-4 md:px-6 bg-black/40 gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Overview & Stats', icon: Activity },
              { id: 'inquiries', label: `Project Inquiries (${inquiries.length})`, icon: FileText },
              { id: 'users', label: `Registered Users (${usersList.length})`, icon: Users },
              { id: 'logs', label: `Auth Event Logs (${authEvents.length})`, icon: Clock },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    audio.playClick();
                  }}
                  className={`flex items-center gap-2 py-3 px-4 border-b-2 text-xs font-mono-code font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-purple-500 text-purple-300 bg-purple-950/20'
                      : 'border-transparent text-neutral-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] font-mono-code text-neutral-400 uppercase tracking-widest block">
                      Total Inquiries
                    </span>
                    <span className="text-2xl md:text-3xl font-syne font-bold text-white">
                      {inquiries.length}
                    </span>
                    <span className="text-[10px] font-mono-code text-purple-400 block">
                      {inquiries.filter((i) => i.status === 'NEW').length} New Pending
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] font-mono-code text-neutral-400 uppercase tracking-widest block">
                      In Review
                    </span>
                    <span className="text-2xl md:text-3xl font-syne font-bold text-yellow-300">
                      {inquiries.filter((i) => i.status === 'REVIEWING').length}
                    </span>
                    <span className="text-[10px] font-mono-code text-neutral-400 block">
                      Under technical evaluation
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] font-mono-code text-neutral-400 uppercase tracking-widest block">
                      Contacted
                    </span>
                    <span className="text-2xl md:text-3xl font-syne font-bold text-cyan-400">
                      {inquiries.filter((i) => i.status === 'CONTACTED').length}
                    </span>
                    <span className="text-[10px] font-mono-code text-neutral-400 block">
                      In discussion with clients
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] font-mono-code text-neutral-400 uppercase tracking-widest block">
                      Completed / Active
                    </span>
                    <span className="text-2xl md:text-3xl font-syne font-bold text-emerald-400">
                      {inquiries.filter((i) => i.status === 'COMPLETED').length}
                    </span>
                    <span className="text-[10px] font-mono-code text-emerald-300 block">
                      Successfully delivered
                    </span>
                  </div>
                </div>

                {/* Recent Inquiries List */}
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono-code text-neutral-300 uppercase tracking-widest flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      RECENT PROJECT INQUIRIES
                    </h3>
                    <button
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-mono-code text-purple-400 hover:underline"
                    >
                      View All ({inquiries.length}) →
                    </button>
                  </div>

                  {inquiries.length === 0 ? (
                    <div className="py-8 text-center text-xs font-mono-code text-neutral-500">
                      No project inquiries recorded yet. Submissions from the form will appear here.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {inquiries.slice(0, 5).map((inq) => (
                        <div
                          key={inq.id}
                          className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-black/40 border border-white/5 gap-3 text-xs font-mono-code"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-white font-bold">{inq.fullName}</span>
                              <span className="px-2 py-0.5 rounded bg-purple-950/60 border border-purple-500/30 text-purple-300 text-[10px]">
                                {inq.projectId}
                              </span>
                              <span className="text-neutral-500">•</span>
                              <span className="text-neutral-300">{inq.projectType}</span>
                            </div>
                            <p className="text-neutral-400 line-clamp-1">{inq.description}</p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-neutral-400 text-[11px]">{inq.budget}</span>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                inq.status === 'NEW'
                                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                  : inq.status === 'REVIEWING'
                                  ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                                  : inq.status === 'CONTACTED'
                                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              }`}
                            >
                              {inq.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. PROJECT INQUIRIES TAB */}
            {activeTab === 'inquiries' && (
              <div className="space-y-5">
                {/* Filter Chips */}
                <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-white/5">
                  <span className="text-[11px] font-mono-code text-neutral-400 mr-2 uppercase">
                    Filter:
                  </span>
                  {(['ALL', 'NEW', 'REVIEWING', 'CONTACTED', 'COMPLETED'] as const).map((filter) => {
                    const count =
                      filter === 'ALL'
                        ? inquiries.length
                        : inquiries.filter((i) => i.status === filter).length;
                    const isActive = statusFilter === filter;
                    return (
                      <button
                        key={filter}
                        onClick={() => {
                          audio.playClick();
                          setStatusFilter(filter);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono-code transition-all cursor-pointer ${
                          isActive
                            ? 'bg-purple-600 text-white font-bold shadow-lg shadow-purple-600/30'
                            : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {filter} ({count})
                      </button>
                    );
                  })}
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="py-16 text-center text-xs font-mono-code text-neutral-500">
                    No inquiries found matching the "{statusFilter}" filter.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredInquiries.map((inq) => {
                      const isExpanded = expandedInquiryId === inq.id;
                      return (
                        <div
                          key={inq.id}
                          className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden text-xs font-mono-code transition-all"
                        >
                          {/* Main Row */}
                          <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1.5 flex-1">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="text-white font-bold text-sm">{inq.fullName}</span>
                                <span className="px-2 py-0.5 rounded bg-purple-950/80 border border-purple-500/40 text-purple-300 font-bold text-[10px]">
                                  {inq.projectId}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-white/5 text-neutral-300 text-[10px]">
                                  {inq.projectType}
                                </span>
                                {inq.company && (
                                  <span className="text-neutral-400 text-[11px]">
                                    ({inq.company})
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-neutral-400 text-[11px]">
                                <a
                                  href={`mailto:${inq.email}?subject=Re:%20Your%20Project%20Inquiry%20[${inq.projectId}]%20—%20Tameem%20Nexus%20Studio`}
                                  className="text-purple-400 hover:underline flex items-center gap-1"
                                >
                                  <Mail className="w-3 h-3" />
                                  <span>{inq.email}</span>
                                </a>
                                {inq.phone && (
                                  <span className="flex items-center gap-1 text-neutral-300">
                                    <Phone className="w-3 h-3 text-purple-400" />
                                    <span>{inq.phone}</span>
                                  </span>
                                )}
                                <span>Budget: <strong className="text-white">{inq.budget}</strong></span>
                                <span>Timeline: <strong className="text-white">{inq.timeline}</strong></span>
                              </div>
                            </div>

                            {/* Status and Action Buttons */}
                            <div className="flex items-center gap-2 shrink-0">
                              <select
                                value={inq.status}
                                onChange={(e) => updateInquiryStatus(inq.id, e.target.value as any)}
                                className="bg-black/60 border border-purple-500/40 rounded-lg px-2.5 py-1.5 text-xs text-purple-300 focus:outline-none cursor-pointer"
                              >
                                <option value="NEW">NEW</option>
                                <option value="REVIEWING">REVIEWING</option>
                                <option value="CONTACTED">CONTACTED</option>
                                <option value="COMPLETED">COMPLETED</option>
                              </select>

                              <button
                                onClick={() => {
                                  audio.playClick();
                                  setExpandedInquiryId(isExpanded ? null : inq.id);
                                }}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                                title="Toggle full brief"
                              >
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          {/* Expandable Full Brief Card */}
                          {isExpanded && (
                            <div className="p-4 md:p-6 bg-black/60 border-t border-white/5 space-y-4 animate-in fade-in duration-200">
                              {/* Description Box */}
                              <div className="space-y-1">
                                <span className="text-[10px] text-purple-400 uppercase tracking-widest block">
                                  PROJECT GOALS & DESCRIPTION
                                </span>
                                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 text-neutral-200 leading-relaxed text-xs whitespace-pre-wrap font-sans">
                                  {inq.description}
                                </div>
                              </div>

                              {/* Services Chips */}
                              {inq.services && inq.services.length > 0 && (
                                <div className="space-y-1.5">
                                  <span className="text-[10px] text-purple-400 uppercase tracking-widest block">
                                    REQUESTED SERVICES & CAPABILITIES
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {inq.services.map((s, idx) => (
                                      <span
                                        key={idx}
                                        className="px-2.5 py-1 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px]"
                                      >
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Additional Requirements & Reference URL */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {inq.referenceUrl && (
                                  <div className="space-y-1">
                                    <span className="text-[10px] text-purple-400 uppercase tracking-widest block">
                                      REFERENCE URL
                                    </span>
                                    <a
                                      href={inq.referenceUrl.startsWith('http') ? inq.referenceUrl : `https://${inq.referenceUrl}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-blue-400 hover:underline flex items-center gap-1.5 truncate"
                                    >
                                      <span>{inq.referenceUrl}</span>
                                      <ExternalLink className="w-3 h-3 shrink-0" />
                                    </a>
                                  </div>
                                )}

                                {inq.country && (
                                  <div className="space-y-1">
                                    <span className="text-[10px] text-purple-400 uppercase tracking-widest block">
                                      CLIENT LOCATION
                                    </span>
                                    <span className="text-neutral-300">{inq.country}</span>
                                  </div>
                                )}
                              </div>

                              {inq.additionalRequirements && (
                                <div className="space-y-1">
                                  <span className="text-[10px] text-purple-400 uppercase tracking-widest block">
                                    ADDITIONAL REQUIREMENTS
                                  </span>
                                  <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 text-neutral-300 text-xs">
                                    {inq.additionalRequirements}
                                  </div>
                                </div>
                              )}

                              {/* Quick Actions & Timestamps */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/5 text-[11px] text-neutral-400">
                                <div>
                                  Submitted: {new Date(inq.createdAt).toLocaleString()} • Email Status: {inq.emailDeliveryStatus || 'LOGGED'}
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => updateInquiryStatus(inq.id, 'REVIEWING')}
                                    className="px-3 py-1 rounded bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/30 text-yellow-300 text-[10px] uppercase font-bold transition-all cursor-pointer"
                                  >
                                    Mark Reviewing
                                  </button>
                                  <button
                                    onClick={() => updateInquiryStatus(inq.id, 'CONTACTED')}
                                    className="px-3 py-1 rounded bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-300 text-[10px] uppercase font-bold transition-all cursor-pointer"
                                  >
                                    Mark Contacted
                                  </button>
                                  <button
                                    onClick={() => updateInquiryStatus(inq.id, 'COMPLETED')}
                                    className="px-3 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 text-[10px] uppercase font-bold transition-all cursor-pointer"
                                  >
                                    Mark Completed
                                  </button>
                                  <a
                                    href={`mailto:${inq.email}?subject=Re:%20Your%20Project%20Inquiry%20[${inq.projectId}]%20—%20Tameem%20Nexus%20Studio`}
                                    className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] uppercase font-bold flex items-center gap-1 transition-all cursor-pointer"
                                  >
                                    <Send className="w-2.5 h-2.5" />
                                    <span>Reply</span>
                                  </a>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 3. USERS TAB */}
            {activeTab === 'users' && (
              <div className="space-y-3">
                {usersList.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 gap-3 text-xs font-mono-code"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={u.profilePhotoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name)}`}
                        alt={u.name}
                        className="w-9 h-9 rounded-full border border-white/20 bg-neutral-800"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-bold">{u.name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-neutral-300">
                            {u.role}
                          </span>
                        </div>
                        <span className="text-neutral-400">{u.email}</span>
                      </div>
                    </div>

                    <div className="text-neutral-400 text-[11px] space-y-0.5 text-right">
                      <div>Joined: {new Date(u.createdAt).toLocaleDateString()}</div>
                      <div>Auth: <span className="text-purple-400 uppercase">{u.authProvider}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 4. EVENT LOGS TAB */}
            {activeTab === 'logs' && (
              <div className="space-y-2">
                {authEvents.length === 0 ? (
                  <div className="text-center py-12 text-neutral-500 font-mono-code text-xs">
                    No auth event logs recorded yet.
                  </div>
                ) : (
                  authEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className="flex flex-col md:flex-row md:items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5 text-xs font-mono-code gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            evt.eventType === 'SIGNUP'
                              ? 'bg-emerald-950 border border-emerald-500/40 text-emerald-300'
                              : 'bg-purple-950 border border-purple-500/40 text-purple-300'
                          }`}
                        >
                          {evt.eventType}
                        </span>
                        <span className="text-white font-bold">{evt.name}</span>
                        <span className="text-neutral-500">({evt.email})</span>
                      </div>

                      <div className="text-neutral-400 text-[11px]">
                        {new Date(evt.timestamp).toLocaleString()} • {evt.provider}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
