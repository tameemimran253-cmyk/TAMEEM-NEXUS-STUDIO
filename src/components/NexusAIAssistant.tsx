import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveInstantQuery } from '../utils/nexusInstantEngine';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  action?: string;
  timestamp: string;
}

interface NexusAIAssistantProps {
  onOpenProjectModal: () => void;
  onOpenPricingModal?: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

const QUICK_PROMPTS = [
  { label: 'Web Development', prompt: 'Tell me about your Web Development services and 3D architecture.' },
  { label: 'App Development', prompt: 'What mobile app platforms do you engineer for iOS and Android?' },
  { label: 'Automation', prompt: 'How does software automation work at Tameem Nexus Studio?' },
  { label: 'AI Agents', prompt: 'What kind of AI agent services do you build?' },
  { label: 'Start a Project', prompt: 'How do I start a project with Tameem Nexus Studio?' },
];

export const NexusAIAssistant: React.FC<NexusAIAssistantProps> = ({
  onOpenProjectModal,
  onOpenPricingModal,
  onNavigateSection,
}) => {
  const { user, nexusChatOpen, setNexusChatOpen } = useAuth();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome_1',
      role: 'assistant',
      content:
        'Welcome to Tameem Nexus Studio. I am Nexus, the studio assistant. Ask about our web development, mobile apps, software automation, AI agent services, or how to start a project.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (nexusChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, nexusChatOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputPrompt).trim();
    if (!query || isTyping) return;

    setInputPrompt('');

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    // 1. Instant local studio knowledge resolution
    const instant = resolveInstantQuery(query, user?.name);
    if (instant) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai_${Date.now()}`,
            role: 'assistant',
            content: instant.text,
            action: instant.action,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setIsTyping(false);
      }, 120);
      return;
    }

    // 2. Backend /api/nexus/chat (Gemini integration preserved)
    try {
      const historyPayload = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/nexus/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          userName: user?.name,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            id: `ai_${Date.now()}`,
            role: 'assistant',
            content:
              data.text ||
              'I can help you explore Web Development, App Development, Software Automation, and AI Agent Services.',
            action: data.action,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        throw new Error('Assistant API unavailable');
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai_err_${Date.now()}`,
          role: 'assistant',
          content:
            'You can explore our four core disciplines directly on this page or submit a brief via the Project Enquiry section (or reach us at tameemimran253@gmail.com).',
          action: 'START_PROJECT',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleActionClick = (actionName?: string) => {
    if (!actionName) return;
    if (actionName === 'START_PROJECT' || actionName === 'CONTACT_STUDIO') {
      onOpenProjectModal();
      setNexusChatOpen(false);
    } else if (actionName === 'OPEN_PRICING') {
      onOpenPricingModal?.();
      setNexusChatOpen(false);
    } else {
      onNavigateSection?.('services');
      setNexusChatOpen(false);
    }
  };

  return (
    <>
      {/* Floating Studio Assistant Launcher */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => setNexusChatOpen(!nexusChatOpen)}
          aria-label={nexusChatOpen ? 'Close Nexus Assistant' : 'Open Nexus Studio Assistant'}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] border border-[#F5F1E9]/15 shadow-lg transition-colors cursor-pointer text-xs font-medium tracking-wide"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Nexus AI</span>
        </button>
      </div>

      {/* Assistant Chat Panel */}
      <AnimatePresence>
        {nexusChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 right-4 sm:right-6 z-50 w-[92vw] sm:w-[400px] h-[540px] max-h-[80vh] rounded-2xl bg-[#F5F1E9] text-[#171717] border border-[#171717]/15 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#171717] text-[#F5F1E9] flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-lg leading-none">Nexus Assistant</h3>
                <p className="text-[11px] font-mono-code text-[#B69A78] mt-1">
                  Tameem Nexus Studio Guide
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNexusChatOpen(false)}
                aria-label="Close Assistant"
                className="p-1.5 rounded-lg text-[#B69A78] hover:text-[#F5F1E9] hover:bg-[#F5F1E9]/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Prompts */}
            <div className="px-4 py-2.5 bg-[#EAE3D8] border-b border-[#171717]/10 flex items-center gap-1.5 overflow-x-auto">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => handleSendMessage(q.prompt)}
                  className="px-2.5 py-1 rounded-md bg-[#F5F1E9] border border-[#171717]/12 text-[11px] text-[#35322D] hover:border-[#F15A35] hover:text-[#171717] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {q.label}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#171717] text-[#F5F1E9]'
                        : 'bg-[#FAF7F2] text-[#171717] border border-[#171717]/10'
                    }`}
                  >
                    {msg.content}
                    {msg.action && (
                      <div className="mt-3 pt-2.5 border-t border-[#171717]/10">
                        <button
                          type="button"
                          onClick={() => handleActionClick(msg.action)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F15A35] hover:text-[#171717] transition-colors cursor-pointer"
                        >
                          <span>
                            {msg.action === 'START_PROJECT' || msg.action === 'CONTACT_STUDIO'
                              ? 'Open Project Enquiry'
                              : msg.action === 'OPEN_PRICING'
                              ? 'View Scope & Pricing'
                              : 'Explore Services'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-mono-code text-[#8A8277] mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="text-xs font-mono-code text-[#756C60] px-1">
                  Nexus is responding...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-[#EAE3D8] border-t border-[#171717]/10 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Ask about services, process, or scope..."
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#171717]/12 text-sm text-[#171717] placeholder-[#8A8277] focus:outline-none focus:border-[#F15A35]"
              />
              <button
                type="submit"
                disabled={!inputPrompt.trim() || isTyping}
                aria-label="Send message"
                className="w-10 h-10 rounded-lg bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
