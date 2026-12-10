import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Building2, UserCheck, Briefcase, Activity, 
  BarChart3, CheckCircle2, XCircle, Search, ShieldCheck, Database 
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const AdminPortal: React.FC = () => {
  const { 
    currentUser, institutions, adminApproveInstitution, 
    certificates, auditLogs, users, 
    approveCompanyByAdmin, rejectCompanyByAdmin,
    resetDemoPendingData
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');

  // Analytics chart data
  const chartData = [
    { month: 'Jan', issued: 240, verified: 120, fraudBlocked: 14 },
    { month: 'Feb', issued: 410, verified: 310, fraudBlocked: 22 },
    { month: 'Mar', issued: 650, verified: 520, fraudBlocked: 35 },
    { month: 'Apr', issued: 980, verified: 810, fraudBlocked: 48 },
    { month: 'May', issued: 1250, verified: 1100, fraudBlocked: 62 },
    { month: 'Jun', issued: 1680, verified: 1490, fraudBlocked: 85 },
    { month: 'Jul', issued: 2150, verified: 1980, fraudBlocked: 102 },
  ];

  const pendingCompanies = users.filter(u => u.role === 'COMPANY' && u.accountStatus === 'PENDING_ADMIN_APPROVAL');
  const approvedCompanies = users.filter(u => u.role === 'COMPANY' && u.accountStatus === 'APPROVED');

  const filteredAudits = auditLogs.filter(log => {
    return log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
           log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
           log.action.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Admin Global Governance Header */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
            <UserCheck className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-stone-100">{currentUser?.name || 'Global Admin'}</h1>
              <span className="editorial-tag px-2 py-0.5 text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded">
                GLOBAL SUPER ADMIN
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-mono">
              CertiChain Network Master Controller & Quorum Governance Desk
            </p>
          </div>
        </div>

        {/* High Level Metrics */}
        <div className="grid grid-cols-3 gap-3 bg-[#050505] p-4 rounded border border-stone-800 text-xs text-center font-mono">
          <div>
            <p className="editorial-tag text-[9px] text-stone-500 uppercase">ISSUERS</p>
            <p className="text-xl font-bold text-emerald-400 mt-0.5">{institutions.length}</p>
          </div>
          <div>
            <p className="editorial-tag text-[9px] text-stone-500 uppercase">CERTS</p>
            <p className="text-xl font-bold text-stone-100 mt-0.5">{certificates.length}</p>
          </div>
          <div>
            <p className="editorial-tag text-[9px] text-stone-500 uppercase">AUDITS</p>
            <p className="text-xl font-bold text-emerald-400 mt-0.5">{auditLogs.length}</p>
          </div>
        </div>
      </section>

      {/* Admin Realtime Firestore Database Control Card */}
      <section className="bg-[#0a0a0a] border border-emerald-500/40 rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl font-mono">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Database className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-bold text-stone-100 uppercase">Realtime Firestore Database Inspector</h2>
              <span className="px-2 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded">
                EXCLUSIVE ADMIN PRIVILEGE
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-sans">
              As Global Admin, you have full real-time access to inspect, query, and insert JSON records into live Firestore collections.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={resetDemoPendingData}
            className="px-4 py-2.5 rounded bg-stone-900 hover:bg-stone-800 text-amber-400 border border-amber-500/30 font-bold text-xs transition-all shrink-0"
          >
            [RESET DEMO PENDING QUEUE]
          </button>
          <button
            onClick={() => {
              const btn = document.getElementById('btn-open-realtime-db');
              if (btn) btn.click();
            }}
            className="px-4 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all flex items-center justify-center space-x-2 shrink-0"
          >
          <Database className="w-4 h-4" />
          <span>[OPEN REALTIME DB INSPECTOR]</span>
        </button>
        </div>
      </section>
      {pendingCompanies.length > 0 && (
        <section className="bg-[#0a0a0a] border border-amber-500/40 rounded-md p-6 space-y-4 shadow-xl font-mono">
          <div className="flex items-center justify-between pb-3 border-b border-stone-800">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-4 h-4 text-amber-400" />
              <h2 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                Pending Enterprise Verifier / Company Approvals ({pendingCompanies.length})
              </h2>
            </div>
            <span className="editorial-tag text-[10px] text-amber-400">REQUIRES GLOBAL ADMIN APPROVAL</span>
          </div>

          <div className="space-y-3">
            {pendingCompanies.map(comp => (
              <div key={comp.id} className="p-4 rounded bg-[#050505] border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-stone-100 text-sm">{comp.companyName || comp.name}</span>
                    <span className="px-2 py-0.5 text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                      {comp.accountStatus}
                    </span>
                  </div>
                  <p className="text-stone-400 text-[11px] mt-0.5">
                    Email: <span className="text-stone-200">{comp.email}</span> • Reg No: <span className="text-emerald-400 font-bold">{comp.companyRegNo || 'N/A'}</span>
                  </p>
                  <p className="text-stone-400 text-[11px]">
                    Industry: {comp.industry || 'Technology'}
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => approveCompanyByAdmin(comp.id)}
                    className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center space-x-1 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>AUTHORIZE COMPANY</span>
                  </button>
                  <button
                    onClick={() => rejectCompanyByAdmin(comp.id)}
                    className="px-3 py-1.5 rounded bg-stone-900 hover:bg-stone-800 text-rose-400 border border-stone-800 flex items-center space-x-1 transition-all"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>REJECT</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {approvedCompanies.length > 0 && (
        <section className="bg-[#0a0a0a] border border-emerald-500/30 rounded-md p-6 space-y-3 shadow-xl font-mono">
          <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
            Approved Corporate Verifiers ({approvedCompanies.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {approvedCompanies.map(comp => (
              <div key={comp.id} className="p-3 rounded bg-[#050505] border border-stone-800 flex items-center justify-between">
                <div>
                  <p className="font-bold text-stone-100">{comp.companyName || comp.name}</p>
                  <p className="text-[10px] text-stone-400">{comp.email}</p>
                </div>
                <span className="px-2 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                  APPROVED
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Analytics Chart */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-4 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 font-mono">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold text-stone-200 uppercase tracking-wider">Network Issuance & Verification Throughput</h2>
          </div>
          <span className="editorial-tag text-[10px] text-stone-500">LIVE METRICS</span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorIssued" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorVerified" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#737373" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#737373" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
              <XAxis dataKey="month" stroke="#737373" fontSize={11} fontFamily="monospace" />
              <YAxis stroke="#737373" fontSize={11} fontFamily="monospace" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#050505', borderColor: '#262626', borderRadius: '4px', fontSize: '11px', fontFamily: 'monospace' }}
              />
              <Area type="monotone" dataKey="issued" stroke="#34d399" fillOpacity={1} fill="url(#colorIssued)" name="Certificates Issued" />
              <Area type="monotone" dataKey="verified" stroke="#a3a3a3" fillOpacity={1} fill="url(#colorVerified)" name="Verifications Processed" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* University Authorization Management */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-4 shadow-xl font-mono">
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold text-stone-200 uppercase tracking-wider">University & Institution Registration Quorum</h2>
          </div>
          <span className="editorial-tag text-[10px] text-stone-500">{institutions.length} Organizations</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-800 text-stone-500 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Institution Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Accreditation</th>
                <th className="py-3 px-4">Voting Progress</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60">
              {institutions.map(inst => (
                <tr key={inst.id} className="hover:bg-stone-900/60 transition-all">
                  <td className="py-3.5 px-4 font-bold text-stone-100 font-sans">{inst.name}</td>
                  <td className="py-3.5 px-4 text-stone-300 font-sans">{inst.category}</td>
                  <td className="py-3.5 px-4 text-stone-400 text-[11px]">{inst.accreditationNo}</td>
                  <td className="py-3.5 px-4">
                    <span className="text-[11px] text-emerald-400 font-bold">
                      {inst.votesFor} For / {inst.votesAgainst} Against
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`editorial-tag px-2 py-0.5 text-[9px] rounded ${
                      inst.status === 'VERIFIED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {inst.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {inst.status === 'PENDING' && (
                      <button
                        onClick={() => adminApproveInstitution(inst.id)}
                        className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[10px] transition-all"
                      >
                        [AUTHORIZE ON-CHAIN]
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Immutable Audit Trail Stream */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-4 shadow-xl font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-800">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold text-stone-200 uppercase tracking-wider">Immutable Event & Audit Ledger</h2>
          </div>

          <div className="relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Search audit details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-[#050505] border border-stone-800 rounded text-stone-100 text-xs placeholder-stone-600 focus:outline-none focus:border-emerald-500 font-mono"
            />
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-stone-500" />
          </div>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {filteredAudits.map(log => (
            <div key={log.id} className="p-3 rounded bg-[#050505] border border-stone-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-stone-100">{log.actor}</span>
                  <span className="editorial-tag px-2 py-0.5 text-[9px] bg-stone-900 text-emerald-400 border border-stone-800 rounded">
                    {log.action}
                  </span>
                </div>
                <p className="text-stone-400 text-[11px] font-sans leading-relaxed">{log.details}</p>
              </div>

              <div className="text-right flex-shrink-0 text-[10px] text-stone-500">
                {new Date(log.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
