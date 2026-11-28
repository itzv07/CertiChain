import React from 'react';
import { Layers, X, Server, Database, Shield, Cpu, ArrowRight, CheckCircle2 } from 'lucide-react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto font-sans">
      <div className="bg-[#0a0a0a] border border-stone-800 rounded-md max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-1.5 rounded bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-100 border border-stone-800 transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title */}
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>PRODUCTION ENGINEERING BLUEPRINT</span>
          </div>
          <h2 className="text-2xl font-bold text-stone-100">CertiChain Real-World Software Architecture</h2>
          <p className="text-xs text-stone-400 font-mono">
            Enterprise Distributed System Design & Microservice Transition
          </p>
        </div>

        {/* Comparison Table: Academic JSP Prototype vs CertiChain Production */}
        <div className="p-5 rounded bg-[#050505] border border-stone-800 space-y-4 font-mono">
          <h3 className="text-xs font-bold text-stone-200 uppercase tracking-wider flex items-center space-x-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <span>Architecture Transformation Matrix</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-800 text-stone-500 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Component Tier</th>
                  <th className="py-2.5 px-3 text-stone-400">Legacy Academic Prototype</th>
                  <th className="py-2.5 px-3 text-emerald-400">CertiChain Production Stack</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/60 font-sans text-xs">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-200 font-mono">Frontend UI</td>
                  <td className="py-2.5 px-3 text-stone-500">Java Server Pages (JSP) + HTML</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-400">React 19 / Next.js + Tailwind CSS</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-200 font-mono">Backend API</td>
                  <td className="py-2.5 px-3 text-stone-500">Java Servlets + Monolithic JDBC</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-400">Spring Boot / Express Microservices + REST/GraphQL</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-200 font-mono">Master Storage</td>
                  <td className="py-2.5 px-3 text-stone-500">Centralized MySQL Database</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-400">PostgreSQL + IPFS Decentralized Cluster</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-200 font-mono">Caching & Speed</td>
                  <td className="py-2.5 px-3 text-stone-500">In-Memory Hash Maps</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-400">Redis Cache + Bloom Filter O(1) Index</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-200 font-mono">Smart Contracts</td>
                  <td className="py-2.5 px-3 text-stone-500">Web3.js Legacy Ethereum</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-400">Solidity Smart Contracts (Sepolia & Polygon)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-200 font-mono">AI Fraud Engine</td>
                  <td className="py-2.5 px-3 text-stone-500">Manual Inspection / None</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-400">Gemini Vision OCR & Neural Forensic Analysis</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Microservices Blueprint List */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-4 rounded bg-[#050505] border border-stone-800 space-y-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <h4 className="font-bold text-stone-200 uppercase">1. Auth & Role Manager</h4>
            <p className="text-[11px] text-stone-400 leading-relaxed font-sans">
              JWT + OAuth 2.0 (Google, Microsoft) + Multi-role RBAC (Student, University, Company, Verifier, Admin).
            </p>
          </div>

          <div className="p-4 rounded bg-[#050505] border border-stone-800 space-y-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <h4 className="font-bold text-stone-200 uppercase">2. IPFS Storage Gateway</h4>
            <p className="text-[11px] text-stone-400 leading-relaxed font-sans">
              PDF credentials stored on IPFS. Cryptographic CIDs anchored to smart contract to eliminate gas bloat.
            </p>
          </div>

          <div className="p-4 rounded bg-[#050505] border border-stone-800 space-y-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <h4 className="font-bold text-stone-200 uppercase">3. Gemini AI Fraud Engine</h4>
            <p className="text-[11px] text-stone-400 leading-relaxed font-sans">
              Server-side neural document inspector extracting OCR tokens and calculating fraud risk percentages.
            </p>
          </div>
        </div>

        {/* Footer Button */}
        <div className="pt-2 text-center font-mono">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all"
          >
            [CLOSE BLUEPRINT]
          </button>
        </div>

      </div>
    </div>
  );
};
