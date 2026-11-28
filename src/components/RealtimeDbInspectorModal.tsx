import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, Database, RefreshCw, Search, CheckCircle2, 
  Layers, Users, Building2, FileCheck, Briefcase, Activity, Plus, Lock 
} from 'lucide-react';
import { COLLECTIONS, upsertDocument } from '../services/firestoreService';

interface RealtimeDbInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RealtimeDbInspectorModal: React.FC<RealtimeDbInspectorModalProps> = ({ isOpen, onClose }) => {
  const { 
    currentUser, isDbConnected, isSeedingDb, seedRealtimeDb, 
    users, institutions, certificates, applications, 
    auditLogs, transactions, verificationLogs 
  } = useApp();

  const [activeCollection, setActiveCollection] = useState<string>(COLLECTIONS.USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddJsonModal, setShowAddJsonModal] = useState(false);
  const [rawJsonInput, setRawJsonInput] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [jsonSuccess, setJsonSuccess] = useState('');

  if (!isOpen) return null;

  // Security check: Only ADMIN role can view the database inspector
  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md font-mono">
        <div className="relative w-full max-w-md bg-[#09090b] border border-stone-800 rounded-xl p-6 shadow-2xl text-center text-stone-100">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-red-400" />
          </div>
          <h2 className="text-base font-bold text-stone-100 uppercase mb-2">Access Denied (Admin Only)</h2>
          <p className="text-xs text-stone-400 mb-6 leading-relaxed">
            Only Global Admin accounts can inspect or modify live Realtime Firestore Database collections.
          </p>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold transition-all border border-stone-700"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  const collectionsList = [
    { id: COLLECTIONS.USERS, label: 'Users Collection', count: users.length, icon: Users },
    { id: COLLECTIONS.INSTITUTIONS, label: 'Institutions', count: institutions.length, icon: Building2 },
    { id: COLLECTIONS.CERTIFICATES, label: 'Certificates Ledger', count: certificates.length, icon: FileCheck },
    { id: COLLECTIONS.APPLICATIONS, label: 'Candidate Applications', count: applications.length, icon: Briefcase },
    { id: COLLECTIONS.AUDIT_LOGS, label: 'Audit Logs', count: auditLogs.length, icon: Layers },
    { id: COLLECTIONS.TRANSACTIONS, label: 'Blockchain Txs', count: transactions.length, icon: Activity },
    { id: COLLECTIONS.VERIFICATION_LOGS, label: 'Verification Logs', count: verificationLogs.length, icon: CheckCircle2 },
  ];

  let rawData: any[] = [];
  if (activeCollection === COLLECTIONS.USERS) rawData = users;
  else if (activeCollection === COLLECTIONS.INSTITUTIONS) rawData = institutions;
  else if (activeCollection === COLLECTIONS.CERTIFICATES) rawData = certificates;
  else if (activeCollection === COLLECTIONS.APPLICATIONS) rawData = applications;
  else if (activeCollection === COLLECTIONS.AUDIT_LOGS) rawData = auditLogs;
  else if (activeCollection === COLLECTIONS.TRANSACTIONS) rawData = transactions;
  else if (activeCollection === COLLECTIONS.VERIFICATION_LOGS) rawData = verificationLogs;

  const filteredData = rawData.filter(item => {
    if (!searchQuery) return true;
    const jsonStr = JSON.stringify(item).toLowerCase();
    return jsonStr.includes(searchQuery.toLowerCase());
  });

  const handleAddCustomRecord = async () => {
    setJsonError('');
    setJsonSuccess('');
    try {
      const parsed = JSON.parse(rawJsonInput);
      await upsertDocument(activeCollection, parsed);
      setJsonSuccess('Record inserted successfully into Firestore real-time collection!');
      setRawJsonInput('');
      setTimeout(() => {
        setShowAddJsonModal(false);
        setJsonSuccess('');
      }, 1000);
    } catch (err: any) {
      setJsonError('Invalid JSON format: ' + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-5xl bg-[#09090b] border border-stone-800 rounded-xl shadow-2xl overflow-hidden font-sans text-stone-100 flex flex-col h-[85vh]">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-[#0d0d10] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-mono font-bold text-sm tracking-wide text-stone-100">
                  Firebase Realtime Firestore Inspector & Database Access
                </h2>
                <span className={`px-2 py-0.5 text-[9px] font-mono rounded border flex items-center space-x-1 ${
                  isDbConnected 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>{isDbConnected ? 'REALTIME FIRESTORE SYNC ACTIVE' : 'CONNECTING FIRESTORE'}</span>
                </span>
              </div>
              <p className="text-[11px] text-stone-400 font-mono">
                Inspect, query, and modify live database state across all connected devices in real-time.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={seedRealtimeDb}
              disabled={isSeedingDb}
              className="px-3 py-1.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-mono transition-all flex items-center space-x-1.5"
              title="Reset or seed Firestore with demo documents"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isSeedingDb ? 'animate-spin' : ''}`} />
              <span>{isSeedingDb ? 'Seeding...' : 'Seed Realtime DB'}</span>
            </button>

            <button 
              onClick={onClose}
              className="p-1 rounded text-stone-400 hover:text-white hover:bg-stone-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Sidebar Collections List */}
          <div className="w-64 border-r border-stone-800 bg-[#070709] p-3 space-y-1 shrink-0 overflow-y-auto">
            <p className="text-[10px] font-mono font-bold uppercase text-stone-400 px-2 py-1">Firestore Collections</p>
            {collectionsList.map(c => {
              const Icon = c.icon;
              const isActive = activeCollection === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => { setActiveCollection(c.id); setSearchQuery(''); }}
                  className={`w-full text-left px-3 py-2.5 rounded font-mono text-xs flex items-center justify-between transition-all ${
                    isActive 
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold' 
                      : 'text-stone-400 hover:bg-stone-900/80 hover:text-stone-200'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-stone-500'}`} />
                    <span className="truncate">{c.label}</span>
                  </div>
                  <span className="px-1.5 py-0.5 text-[10px] rounded bg-stone-800 text-stone-300">
                    {c.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Records & Documents Viewer */}
          <div className="flex-1 flex flex-col p-4 bg-[#050505] overflow-hidden">
            
            {/* Action Bar */}
            <div className="flex items-center justify-between gap-3 mb-4 shrink-0 font-mono text-xs">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-500 absolute left-3 top-2.5" />
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeCollection} records...`}
                  className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-1.5 pl-9 text-stone-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                onClick={() => {
                  setShowAddJsonModal(true);
                  setRawJsonInput(JSON.stringify({
                    id: `${activeCollection.slice(0, 4)}_${Date.now()}`,
                    name: "Sample Record",
                    createdAt: new Date().toISOString()
                  }, null, 2));
                }}
                className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center space-x-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>+ Insert Document</span>
              </button>
            </div>

            {/* Document JSON Cards */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 font-mono text-xs">
              {filteredData.length === 0 ? (
                <div className="text-center py-12 text-stone-500">
                  <Database className="w-8 h-8 mx-auto mb-2 opacity-40 text-emerald-400" />
                  <p>No records found matching query in collection <span className="text-emerald-400">{activeCollection}</span></p>
                </div>
              ) : (
                filteredData.map((docItem, idx) => (
                  <div key={docItem.id || docItem.txHash || idx} className="p-3.5 rounded bg-stone-900/70 border border-stone-800 hover:border-stone-700 transition-all">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-800 text-[11px]">
                      <span className="font-bold text-emerald-400">
                        DOC ID: {docItem.id || docItem.txHash}
                      </span>
                      <span className="text-stone-500 uppercase">{activeCollection}</span>
                    </div>
                    <pre className="text-[11px] leading-relaxed text-stone-300 bg-black/60 p-3 rounded border border-stone-900 overflow-x-auto">
                      {JSON.stringify(docItem, null, 2)}
                    </pre>
                  </div>
                ))
              )}
            </div>

          </div>

        </div>

        {/* Insert Custom Document Modal */}
        {showAddJsonModal && (
          <div className="absolute inset-0 bg-black/90 z-50 flex items-center justify-center p-6">
            <div className="w-full max-w-lg bg-stone-900 border border-stone-700 rounded-lg p-5 font-mono text-xs">
              <div className="flex items-center justify-between mb-3 border-b border-stone-800 pb-2">
                <span className="font-bold text-stone-100">Insert Document into '{activeCollection}'</span>
                <button onClick={() => setShowAddJsonModal(false)} className="text-stone-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {jsonError && <p className="text-red-400 mb-2">{jsonError}</p>}
              {jsonSuccess && <p className="text-emerald-400 mb-2">{jsonSuccess}</p>}

              <textarea 
                rows={10}
                value={rawJsonInput}
                onChange={e => setRawJsonInput(e.target.value)}
                className="w-full bg-black border border-stone-800 rounded p-3 text-emerald-400 focus:outline-none focus:border-emerald-500 font-mono text-xs"
              />

              <div className="flex items-center justify-end space-x-2 mt-4">
                <button
                  onClick={() => setShowAddJsonModal(false)}
                  className="px-3 py-1.5 rounded bg-stone-800 text-stone-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCustomRecord}
                  className="px-3 py-1.5 rounded bg-emerald-500 text-black font-bold"
                >
                  Insert to Firestore Realtime
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
