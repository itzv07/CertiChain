import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { HeaderNavbar } from './components/HeaderNavbar';
import { LandingPage } from './components/LandingPage';
import { PublicVerify } from './components/PublicVerify';
import { StudentPortal } from './components/StudentPortal';
import { InstitutionPortal } from './components/InstitutionPortal';
import { EmployerPortal } from './components/EmployerPortal';
import { AdminPortal } from './components/AdminPortal';
import { AiFraudStudio } from './components/AiFraudStudio';
import { BlockchainExplorer } from './components/BlockchainExplorer';
import { AiChatbot } from './components/AiChatbot';
import { ArchitectureModal } from './components/ArchitectureModal';
import { Sparkles, Layers } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { currentUser, activeTab, setActiveTab } = useApp();
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-stone-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-black editorial-grid-bg">
      
      {/* Editorial Navigation */}
      <HeaderNavbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        openAiChat={() => setIsAiChatOpen(true)} 
        openArchitecture={() => setIsArchModalOpen(true)} 
        showAuthModal={showAuthModal}
        setShowAuthModal={setShowAuthModal}
      />

      {/* Main Editorial Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dynamic View Switcher based on Active Tab */}
        {activeTab === 'home' && (
          <LandingPage
            onOpenAuthModal={() => setShowAuthModal(true)}
            onOpenAiChat={() => setIsAiChatOpen(true)}
          />
        )}
        {activeTab === 'verify' && <PublicVerify />}
        {activeTab === 'student' && <StudentPortal />}
        {activeTab === 'institution' && <InstitutionPortal />}
        {activeTab === 'employer' && <EmployerPortal />}
        {activeTab === 'admin' && <AdminPortal />}
        {activeTab === 'ai-studio' && <AiFraudStudio />}
        {activeTab === 'blockchain' && <BlockchainExplorer />}

      </main>

      {/* Floating Editorial Control Triggers */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col space-y-3">
        {/* System Architecture Trigger - Admin Only */}
        {currentUser?.role === 'ADMIN' && (
          <button
            onClick={() => setIsArchModalOpen(true)}
            className="p-3.5 rounded-lg bg-[#0a0a0a] border border-stone-800 hover:border-emerald-500/50 text-stone-300 hover:text-emerald-400 shadow-2xl transition-all flex items-center space-x-2 group"
            title="System Architecture Blueprint (Admin Only)"
          >
            <Layers className="w-4 h-4 text-emerald-400 group-hover:rotate-12 transition-transform" />
            <span className="editorial-tag text-[11px] font-mono tracking-wider hidden sm:inline">ARCHITECTURE</span>
          </button>
        )}

        {/* AI RAG Assistant Trigger */}
        <button
          onClick={() => setIsAiChatOpen(true)}
          className="p-3.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black shadow-xl shadow-emerald-500/20 transition-all flex items-center space-x-2 font-mono text-xs font-bold"
        >
          <Sparkles className="w-4 h-4 text-black" />
          <span className="editorial-tag text-[11px] font-bold tracking-wider hidden sm:inline">AI ASSISTANT</span>
        </button>
      </div>

      {/* AI Chatbot Drawer Component */}
      <AiChatbot isOpen={isAiChatOpen} onClose={() => setIsAiChatOpen(false)} />

      {/* Architecture System Blueprint Modal */}
      <ArchitectureModal isOpen={isArchModalOpen} onClose={() => setIsArchModalOpen(false)} />

      {/* Editorial Footer */}
      <footer className="border-t border-stone-900 bg-[#050505] py-8 px-4 text-xs text-stone-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p className="font-semibold text-stone-300">
              CertiChain — Blockchain &amp; AI Credential Verification Platform
            </p>
            <p className="text-[11px] text-stone-500 font-mono">
              Ethereum Sepolia · IPFS Storage · Gemini Vision OCR · Bloom Filter O(1)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-4 font-mono text-[11px]">
            <button
              onClick={() => {
                setActiveTab('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-emerald-400 transition-colors text-stone-400 whitespace-nowrap"
            >
              [HOME]
            </button>
            <span className="text-stone-700" aria-hidden="true">·</span>
            <button
              onClick={() => {
                setActiveTab('verify');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-emerald-400 transition-colors text-stone-400 whitespace-nowrap"
            >
              [PUBLIC VERIFY]
            </button>
            <span className="text-stone-700" aria-hidden="true">·</span>
            <button
              onClick={() => {
                setActiveTab('blockchain');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-emerald-400 transition-colors text-stone-400 whitespace-nowrap"
            >
              [SOLIDITY CONTRACTS]
            </button>
            {currentUser?.role === 'ADMIN' && (
              <>
                <span className="text-stone-700" aria-hidden="true">·</span>
                <button
                  onClick={() => setIsArchModalOpen(true)}
                  className="hover:text-emerald-400 transition-colors text-stone-400 whitespace-nowrap"
                >
                  [SYSTEM ARCHITECTURE]
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
