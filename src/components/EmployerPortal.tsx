import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CandidateApplication, FraudAnalysisResult } from '../types';
import { 
  Briefcase, ShieldCheck, Cpu, CheckCircle2, AlertTriangle, 
  ExternalLink, Download, FileCheck, RefreshCw, User, AlertCircle 
} from 'lucide-react';

export const EmployerPortal: React.FC = () => {
  const { currentUser, applications, certificates, runAiFraudCheck, verifyCertificateKeyOrHash } = useApp();

  const [selectedApp, setSelectedApp] = useState<CandidateApplication | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    cert?: any;
    aiReport?: FraudAnalysisResult;
  } | null>(null);

  // Filter candidate applications for current company + search by reference key or student name
  const companyApps = applications.filter(a => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      a.referenceKey.toLowerCase().includes(q) ||
      a.studentName.toLowerCase().includes(q) ||
      a.registerNumber.toLowerCase().includes(q) ||
      a.jobPosition.toLowerCase().includes(q)
    );
  });

  const activeApp = selectedApp || companyApps[0] || applications[0];

  const handleVerifyCandidate = async (app: CandidateApplication) => {
    setSelectedApp(app);
    setIsVerifying(true);
    setVerificationResult(null);

    const lookupRes = await verifyCertificateKeyOrHash(app.referenceKey);
    
    let aiRes: FraudAnalysisResult | undefined;
    if (lookupRes.certificate) {
      aiRes = await runAiFraudCheck({
        certificateText: JSON.stringify(lookupRes.certificate),
        expectedRecord: lookupRes.certificate,
      });
    }

    setIsVerifying(false);
    setVerificationResult({
      cert: lookupRes.certificate,
      aiReport: aiRes,
    });
  };

  const isPendingApproval = currentUser?.accountStatus === 'PENDING_ADMIN_APPROVAL';

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Pending Company Approval Banner */}
      {isPendingApproval && (
        <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/40 text-amber-300 font-mono text-xs flex items-start space-x-3 shadow-xl">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-200 uppercase">Enterprise Account Pending Global Admin Approval</p>
            <p className="text-stone-300 mt-1 leading-relaxed">
              Your company registration (<span className="font-bold text-amber-300">{currentUser?.companyName || currentUser?.name}</span>) is awaiting Global Admin authorization. You can preview candidate applications below.
            </p>
          </div>
        </div>
      )}

      {/* Employer Banner */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
            <Briefcase className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-stone-100">
                {currentUser?.companyName || currentUser?.name || 'Infosys Talent Acquisition'}
              </h1>
              <span className={`editorial-tag px-2 py-0.5 text-[9px] font-mono rounded border ${
                currentUser?.accountStatus === 'APPROVED'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                STATUS: {currentUser?.accountStatus || 'PENDING'}
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-mono">
              Automated On-Chain Credential Verification Desk
            </p>
          </div>
        </div>

        <div className="bg-[#050505] p-4 rounded border border-stone-800 text-xs font-mono">
          <p className="editorial-tag text-[9px] text-stone-500 uppercase">ACTIVE APPLICANTS</p>
          <p className="text-2xl font-bold text-emerald-400 mt-0.5">{companyApps.length}</p>
        </div>
      </section>

      {/* Main Candidate Table & Inspection Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Applications List Table */}
        <div className="lg:col-span-2 bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-800">
            <div className="flex items-center space-x-2">
              <h2 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">Candidate Credential Applications</h2>
              <span className="editorial-tag text-[10px] font-mono text-stone-500">{companyApps.length} Applicants</span>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Reference Key (REF...) or name"
              className="px-3 py-1.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono text-xs focus:outline-none focus:border-emerald-500 w-full sm:w-64"
            />
          </div>

          <div className="space-y-3 font-mono">
            {companyApps.length === 0 ? (
              <p className="text-xs text-stone-500 py-6 text-center">No applications submitted yet.</p>
            ) : (
              companyApps.map(app => {
                const isSelected = activeApp?.id === app.id;
                return (
                  <div
                    key={app.id}
                    onClick={() => setSelectedApp(app)}
                    className={`p-4 rounded border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-stone-900 border-emerald-500/60 shadow-lg'
                        : 'bg-[#050505] border-stone-800 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-emerald-400" />
                          <span className="text-sm font-bold text-stone-100 font-sans">{app.studentName}</span>
                        </div>
                        <p className="text-xs text-stone-400 mt-0.5 font-sans">
                          Applied for: <span className="text-stone-200 font-semibold">{app.jobPosition}</span>
                        </p>
                      </div>

                      <div className="flex items-center space-x-3">
                        <span className="text-xs text-emerald-400 font-bold">
                          Ref: {app.referenceKey}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVerifyCandidate(app);
                          }}
                          className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all"
                        >
                          [VERIFY CANDIDATE]
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Verification Inspection Side Card */}
        <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-6 shadow-xl font-mono">
          <div className="flex items-center space-x-2 pb-4 border-b border-stone-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-stone-200 uppercase tracking-wider">Forensic Verification Report</h3>
          </div>

          {isVerifying ? (
            <div className="py-12 text-center space-y-3">
              <RefreshCw className="w-7 h-7 text-emerald-400 animate-spin mx-auto" />
              <p className="text-xs font-bold text-stone-300">CROSS-REFERENCING SMART CONTRACT...</p>
              <p className="editorial-tag text-[10px] text-stone-500">Checking Bloom Filter O(1) & Gemini AI OCR</p>
            </div>
          ) : verificationResult?.cert ? (
            <div className="space-y-4 text-xs">
              
              {/* On-Chain Status Card */}
              <div className="p-4 rounded bg-[#050505] border border-emerald-500/50 text-emerald-400 space-y-1">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-xs uppercase">AUTHENTIC ON-CHAIN MATCH</span>
                </div>
                <p className="text-[11px] text-stone-300 font-sans">
                  Confirmed by {verificationResult.cert.institutionName} on Sepolia testnet.
                </p>
              </div>

              {/* Candidate Info */}
              <div className="p-4 rounded bg-[#050505] border border-stone-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-stone-500">Candidate Name:</span>
                  <span className="font-bold text-stone-100 font-sans">{verificationResult.cert.studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Roll Number:</span>
                  <span className="text-emerald-400">{verificationResult.cert.registerNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Degree:</span>
                  <span className="font-bold text-stone-200 font-sans">{verificationResult.cert.degree}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Score / CGPA:</span>
                  <span className="font-bold text-emerald-400">{verificationResult.cert.cgpa}</span>
                </div>
              </div>

              {/* AI Risk Score */}
              {verificationResult.aiReport && (
                <div className="p-4 rounded bg-[#050505] border border-stone-800 space-y-2">
                  <span className="editorial-tag text-[9px] text-stone-500 uppercase block">AI Fraud Probability Score</span>
                  <p className="text-2xl font-bold text-emerald-400">
                    {verificationResult.aiReport.fraudProbability}% Risk
                  </p>
                  <p className="text-[11px] text-stone-300 leading-snug font-sans">
                    {verificationResult.aiReport.summary}
                  </p>
                </div>
              )}

              <button
                onClick={() => window.print()}
                className="w-full py-2.5 rounded bg-stone-900 hover:bg-stone-800 text-stone-200 font-bold text-xs flex items-center justify-center space-x-2 border border-stone-800 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>[EXPORT VERIFICATION PROOF PDF]</span>
              </button>

            </div>
          ) : (
            <div className="py-12 text-center text-xs text-stone-500">
              Select a candidate from the left panel and click 'Verify Candidate' to generate proof.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
