import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, Cpu, Bell, CheckCircle2, 
  ChevronDown, Layers, Building2, GraduationCap, 
  Briefcase, UserCheck, Sparkles, Network, Database, LogIn 
} from 'lucide-react';
import { AuthModal } from './AuthModal';
import { RealtimeDbInspectorModal } from './RealtimeDbInspectorModal';

interface HeaderNavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openAiChat: () => void;
  openArchitecture: () => void;
  showAuthModal: boolean;
  setShowAuthModal: (open: boolean) => void;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  activeTab,
  setActiveTab,
  openAiChat,
  openArchitecture,
  showAuthModal,
  setShowAuthModal,
}) => {
  const { 
    currentUser, notifications, markNotificationRead, clearAllNotifications, 
    isDbConnected 
  } = useApp();

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showDbInspectorModal, setShowDbInspectorModal] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      <header id="certichain-navbar" className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-stone-800 text-stone-100 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo & Brand - Editorial Minimalist */}
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center space-x-3 cursor-pointer text-left shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 rounded"
            >
              <div className="w-9 h-9 rounded-md bg-stone-900 border border-stone-700 flex items-center justify-center text-emerald-400 shrink-0">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-lg tracking-tight text-stone-100 whitespace-nowrap">
                    CertiChain
                  </span>
                </div>
                <p className="editorial-tag text-[10px] text-stone-400 font-mono hidden sm:block whitespace-nowrap">
                  VERIFICATION &amp; AI FRAUD ENGINE
                </p>
              </div>
            </button>

            {/* Navigation Links - Editorial Tabs */}
            <nav className="hidden md:flex items-center space-x-1 bg-[#0a0a0a] p-1 rounded-md border border-stone-800">
              <button
                id="nav-btn-home"
                onClick={() => setActiveTab('home')}
                className={`px-3 py-1.5 rounded text-xs font-mono tracking-wide transition-all whitespace-nowrap shrink-0 ${
                  activeTab === 'home' 
                    ? 'bg-stone-800 text-emerald-400 border border-stone-700 font-bold' 
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
                }`}
              >
                [HOME]
              </button>

              <button
                id="nav-btn-verify"
                onClick={() => setActiveTab('verify')}
                className={`px-3 py-1.5 rounded text-xs font-mono tracking-wide transition-all whitespace-nowrap shrink-0 ${
                  activeTab === 'verify' 
                    ? 'bg-stone-800 text-emerald-400 border border-stone-700 font-bold' 
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
                }`}
              >
                [PUBLIC VERIFY]
              </button>

              <button
                id="nav-btn-role-portal"
                onClick={() => {
                  if (currentUser?.role === 'STUDENT') setActiveTab('student');
                  else if (currentUser?.role === 'INSTITUTION') setActiveTab('institution');
                  else if (currentUser?.role === 'COMPANY') setActiveTab('employer');
                  else if (currentUser?.role === 'ADMIN') setActiveTab('admin');
                  else setActiveTab('verify');
                }}
                className={`px-3 py-1.5 rounded text-xs font-mono tracking-wide transition-all whitespace-nowrap shrink-0 ${
                  ['student', 'institution', 'employer', 'admin'].includes(activeTab)
                    ? 'bg-stone-800 text-emerald-400 border border-stone-700 font-bold'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
                }`}
              >
                {currentUser?.role === 'STUDENT' && '[STUDENT WALLET]'}
                {currentUser?.role === 'INSTITUTION' && '[UNIVERSITY ISSUANCE]'}
                {currentUser?.role === 'COMPANY' && '[EMPLOYER PORTAL]'}
                {currentUser?.role === 'ADMIN' && '[GOVERNANCE ADMIN]'}
                {currentUser?.role === 'PUBLIC_VERIFIER' && '[PUBLIC GUEST PORTAL]'}
                {!currentUser && '[PORTAL]'}
              </button>

              <button
                id="nav-btn-blockchain"
                onClick={() => setActiveTab('blockchain')}
                className={`px-3 py-1.5 rounded text-xs font-mono tracking-wide transition-all flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'blockchain' 
                    ? 'bg-stone-800 text-emerald-400 border border-stone-700 font-bold' 
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>[CONTRACTS]</span>
              </button>

              <button
                id="nav-btn-ai-studio"
                onClick={() => setActiveTab('ai-studio')}
                className={`px-3 py-1.5 rounded text-xs font-mono tracking-wide transition-all flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'ai-studio' 
                    ? 'bg-stone-800 text-emerald-400 border border-stone-700 font-bold' 
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
                }`}
              >
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                <span>[AI FRAUD STUDIO]</span>
              </button>
            </nav>

            {/* Right Action Tools */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              
              {/* Realtime DB Inspector Button - Admin Only */}
              {currentUser?.role === 'ADMIN' && (
                <button
                  id="btn-open-realtime-db"
                  onClick={() => setShowDbInspectorModal(true)}
                  className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-emerald-400 border border-stone-800 transition-all flex items-center space-x-1.5 text-xs font-mono"
                  title="Open Realtime Firestore Database Inspector (Admin Only)"
                >
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span className="hidden lg:inline text-[11px] font-bold">REALTIME DB</span>
                </button>
              )}

              {/* System Architecture Button - Admin Only */}
              {currentUser?.role === 'ADMIN' && (
                <button
                  id="btn-open-architecture"
                  onClick={openArchitecture}
                  className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-emerald-400 border border-stone-800 transition-all flex items-center space-x-1.5 text-xs font-mono"
                  title="View Architecture Blueprint (Admin Only)"
                >
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span className="hidden lg:inline text-[11px]">ARCH</span>
                </button>
              )}

              {/* AI Assistant Button */}
              <button
                id="btn-open-ai-chat"
                onClick={openAiChat}
                className="p-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-emerald-400 border border-stone-800 transition-all flex items-center space-x-1.5 text-xs font-mono"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline text-[11px]">AI</span>
              </button>

              {/* Notifications Menu */}
              <div className="relative">
                <button
                  id="btn-toggle-notifications"
                  onClick={() => setShowNotifMenu(!showNotifMenu)}
                  className="relative p-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-800 transition-all"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-black font-mono font-bold text-[9px] rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifMenu && (
                  <div className="absolute right-0 mt-2 w-80 bg-[#0a0a0a] border border-stone-800 rounded-md shadow-2xl p-4 z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-stone-800 mb-3 font-mono">
                      <span className="font-bold text-xs uppercase text-stone-200">System Notifications</span>
                      <button 
                        onClick={clearAllNotifications}
                        className="text-[10px] text-emerald-400 hover:underline uppercase"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-stone-500 text-center py-4 font-mono">No new notifications</p>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            onClick={() => markNotificationRead(n.id)}
                            className={`p-2.5 rounded border text-xs cursor-pointer transition-all ${
                              n.read 
                                ? 'bg-[#050505] border-stone-900 text-stone-500' 
                                : 'bg-stone-900/80 border-stone-700 text-stone-200'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-semibold text-stone-100">{n.title}</span>
                              {!n.read && <span className="w-2 h-2 rounded-full bg-emerald-400"></span>}
                            </div>
                            <p className="text-[11px] leading-relaxed text-stone-300">{n.message}</p>
                            <span className="text-[10px] text-stone-500 font-mono mt-1 block">
                              {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Auth & Role Account Button */}
              <button
                id="btn-open-auth-modal"
                onClick={() => setShowAuthModal(true)}
                className="flex items-center space-x-2 px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-all shadow-md"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {currentUser ? `${currentUser.name.split(' ')[0]} (${currentUser.role})` : 'LOG IN / ROLE'}
                </span>
              </button>

            </div>

          </div>

          {/* Mobile Single-Row Scrollable Navigation */}
          <nav
            aria-label="Mobile navigation"
            className="flex md:hidden items-center space-x-1 pb-2.5 overflow-x-auto no-scrollbar"
          >
            <button
              onClick={() => setActiveTab('home')}
              className={`px-2.5 py-1 rounded text-[11px] font-mono whitespace-nowrap shrink-0 ${
                activeTab === 'home'
                  ? 'bg-stone-800 text-emerald-400 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              [HOME]
            </button>
            <button
              onClick={() => setActiveTab('verify')}
              className={`px-2.5 py-1 rounded text-[11px] font-mono whitespace-nowrap shrink-0 ${
                activeTab === 'verify'
                  ? 'bg-stone-800 text-emerald-400 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              [VERIFY]
            </button>
            <button
              onClick={() => {
                if (currentUser?.role === 'STUDENT') setActiveTab('student');
                else if (currentUser?.role === 'INSTITUTION') setActiveTab('institution');
                else if (currentUser?.role === 'COMPANY') setActiveTab('employer');
                else if (currentUser?.role === 'ADMIN') setActiveTab('admin');
                else setActiveTab('verify');
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-mono whitespace-nowrap shrink-0 ${
                ['student', 'institution', 'employer', 'admin'].includes(activeTab)
                  ? 'bg-stone-800 text-emerald-400 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              [PORTAL]
            </button>
            <button
              onClick={() => setActiveTab('blockchain')}
              className={`px-2.5 py-1 rounded text-[11px] font-mono whitespace-nowrap shrink-0 ${
                activeTab === 'blockchain'
                  ? 'bg-stone-800 text-emerald-400 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              [CONTRACTS]
            </button>
            <button
              onClick={() => setActiveTab('ai-studio')}
              className={`px-2.5 py-1 rounded text-[11px] font-mono whitespace-nowrap shrink-0 ${
                activeTab === 'ai-studio'
                  ? 'bg-stone-800 text-emerald-400 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              [AI STUDIO]
            </button>
          </nav>
        </div>
      </header>

      {/* Auth Modal Component */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />

      {/* Realtime Database Inspector Modal */}
      <RealtimeDbInspectorModal
        isOpen={showDbInspectorModal}
        onClose={() => setShowDbInspectorModal(false)}
      />
    </>
  );
};
