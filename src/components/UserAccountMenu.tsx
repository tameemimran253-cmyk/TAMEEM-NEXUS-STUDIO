import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Shield, MessageSquare, FileText, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface UserAccountMenuProps {
  onOpenProjectModal: () => void;
}

export const UserAccountMenu: React.FC<UserAccountMenuProps> = ({ onOpenProjectModal }) => {
  const { user, logout, setProfileModalOpen, setAdminModalOpen, setNexusChatOpen } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'TN';

  const isAdmin =
    user.role === 'admin' || user.email.toLowerCase() === 'tameemimran253@gmail.com';

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#EAE3D8] hover:bg-[#E1D8CA] border border-[#171717]/12 text-[#171717] transition-colors cursor-pointer"
        aria-label="Account menu"
      >
        <div className="w-6 h-6 rounded-full bg-[#171717] text-[#F5F1E9] flex items-center justify-center text-[10px] font-mono-code font-medium">
          {initials}
        </div>
        <span className="text-xs font-medium max-w-[84px] truncate hidden lg:inline">
          {user.name.split(' ')[0]}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#57524A] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-60 rounded-xl bg-[#FAF7F2] border border-[#171717]/15 shadow-xl p-2 z-50 text-[#171717]">
          <div className="p-3 border-b border-[#171717]/10 mb-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold truncate">{user.name}</span>
              {isAdmin && (
                <span className="text-[10px] font-mono-code uppercase text-[#F15A35]">Admin</span>
              )}
            </div>
            <span className="text-[11px] font-mono-code text-[#6B645A] truncate block mt-0.5">
              {user.email}
            </span>
          </div>

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setProfileModalOpen(true);
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs hover:bg-[#EAE3D8] transition-colors cursor-pointer text-left"
            >
              <User className="w-3.5 h-3.5 text-[#8A6F50]" />
              <span>Profile &amp; Account</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenProjectModal();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs hover:bg-[#EAE3D8] transition-colors cursor-pointer text-left"
            >
              <FileText className="w-3.5 h-3.5 text-[#8A6F50]" />
              <span>Start Project Enquiry</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNexusChatOpen(true);
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs hover:bg-[#EAE3D8] transition-colors cursor-pointer text-left"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#8A6F50]" />
              <span>Ask Nexus AI</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setAdminModalOpen(true);
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs bg-[#171717] text-[#F5F1E9] hover:bg-[#F15A35] transition-colors cursor-pointer text-left mt-1"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Dashboard</span>
              </button>
            )}

            <div className="h-[1px] bg-[#171717]/10 my-1" />

            <button
              type="button"
              onClick={() => {
                logout();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#9B2C17] hover:bg-[#F15A35]/10 transition-colors cursor-pointer text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
