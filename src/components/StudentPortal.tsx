import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Certificate } from '../types';
import { 
  GraduationCap, Award, ExternalLink, Send, Building2, 
  CheckCircle2, Clock, Share2, Download, AlertCircle 
} from 'lucide-react';

export const StudentPortal: React.FC = () => {
  const { currentUser, certificates, applyForJob, applications, users, requestCertificateCorrection, correctionRequests } = useApp();

  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState('user_company_1');
  const [jobPosition, setJobPosition] = useState('Senior AI/ML & Blockchain Engineer');
  const [isApplying, setIsAnalyzing] = useState(false);
  const [appSuccessMessage, setAppSuccessMessage] = useState('');
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [correctionReason, setCorrectionReason] = useState('');
  const [correctionCgpa, setCorrectionCgpa] = useState('');
  const [correctionDegree, setCorrectionDegree] = useState('');
  const [correctionMsg, setCorrectionMsg] = useState('');

  // Filter certificates issued to current student
  const studentCerts = certificates.filter(c => 
    c.studentName.toLowerCase().includes(currentUser?.name.toLowerCase() || '') ||
    c.studentWallet?.toLowerCase() === currentUser?.walletAddress?.toLowerCase() ||
    c.registerNumber === currentUser?.registerNumber ||
    c.registerNumber === '2273A39008' // Default match for demo
  );

  const activeCert = selectedCert || studentCerts[0] || certificates[0];

  const companies = users.filter(u => u.role === 'COMPANY');

  const handleApply = async () => {
    if (!activeCert) return;
    setIsAnalyzing(true);

    const targetCompany = companies.find(c => c.id === selectedCompanyId) || companies[0];

    const result = await applyForJob({
      companyId: targetCompany ? targetCompany.id : 'company_infosys',
      companyName: targetCompany ? (targetCompany.companyName || targetCompany.name) : 'INFOSYS',
      jobPosition,
      certificateId: activeCert.id,
      referenceKey: activeCert.referenceKey,
    });

    setIsAnalyzing(false);
    setAppSuccessMessage(`Application sent to ${result.companyName} for position: ${result.jobPosition}!`);
    setTimeout(() => setAppSuccessMessage(''), 4000);
  };

  const studentApplications = applications.filter(a => 
    a.studentName.toLowerCase() === currentUser?.name.toLowerCase() || 
    a.studentId === currentUser?.id
  );

  const isPendingApproval = currentUser?.accountStatus === 'PENDING_INSTITUTE_APPROVAL';

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Pending University Approval Banner */}
      {isPendingApproval && (
        <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/40 text-amber-300 font-mono text-xs flex items-start space-x-3 shadow-xl">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-200 uppercase">Student Registration Pending University Approval</p>
            <p className="text-stone-300 mt-1 leading-relaxed">
              Your profile has been submitted to <span className="font-bold text-amber-300">{currentUser.institutionName || 'your university'}</span>. The university registrar must approve your registration in the real-time database before new certificates are issued to your portal.
            </p>
          </div>
        </div>
      )}

      {/* Student Profile Header - Editorial Style */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
            <GraduationCap className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-stone-100">{currentUser?.name}</h1>
              <span className={`editorial-tag px-2 py-0.5 text-[9px] font-mono rounded border ${
                currentUser?.accountStatus === 'APPROVED'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                STATUS: {currentUser?.accountStatus || 'PENDING'}
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-mono">
              {currentUser?.institutionName || 'PBR Visvodaya Institute of Technology'} • Reg No: <span className="text-stone-200 font-bold">{currentUser?.registerNumber || '2273A39008'}</span>
            </p>
            <p className="editorial-tag text-[10px] font-mono text-stone-500 mt-1 truncate max-w-sm">
              Wallet: {currentUser?.walletAddress}
            </p>
          </div>
        </div>

        {/* Wallet Stats */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 bg-[#050505] p-4 rounded border border-stone-800 text-xs font-mono">
          <div>
            <p className="editorial-tag text-[9px] text-stone-500 uppercase">ACTIVE CREDENTIALS</p>
            <p className="text-xl font-bold text-emerald-400 mt-0.5">{studentCerts.length}</p>
          </div>
          <div>
            <p className="editorial-tag text-[9px] text-stone-500 uppercase">VERIFICATION HITS</p>
            <p className="text-xl font-bold text-stone-100 mt-0.5">
              {studentCerts.reduce((acc, c) => acc + c.verificationCount, 0)}
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid: Credential Viewer & Job Application Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Credential Wallet List & Active Certificate */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-100 font-mono flex items-center space-x-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>[DIGITAL CREDENTIAL WALLET]</span>
            </h2>
            <span className="editorial-tag text-[10px] text-stone-500 font-mono">{studentCerts.length} Verified Certificates</span>
          </div>

          {/* Certificate Selection Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {studentCerts.map(cert => {
              const isSelected = activeCert?.id === cert.id;
              return (
                <div
                  key={cert.id}
                  onClick={() => setSelectedCert(cert)}
                  className={`p-4 rounded border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-stone-900 border-emerald-500/60 shadow-lg'
                      : 'bg-[#0a0a0a] border-stone-800 hover:border-stone-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="editorial-tag text-[10px] font-mono text-emerald-400 font-bold">{cert.referenceKey}</span>
                    <span className="editorial-tag px-2 py-0.5 text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                      ON-CHAIN
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-stone-100 truncate">{cert.degree}</h3>
                  <p className="text-xs text-stone-400 truncate mt-0.5">{cert.institutionName}</p>
                  <div className="mt-3 pt-2 border-t border-stone-800 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-stone-500">CGPA: <b className="text-emerald-400">{cert.cgpa}</b></span>
                    <span className="text-stone-500">Issued: {cert.issueDate}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Certificate Display Card */}
          {activeCert && (
            <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-8 space-y-6 relative overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between pb-6 border-b border-stone-800">
                <div>
                  <span className="editorial-tag text-[10px] font-mono text-emerald-400 uppercase tracking-widest block">
                    OFFICIAL DIGITAL DIPLOMA
                  </span>
                  <h3 className="text-xl font-bold text-stone-100 mt-1">{activeCert.institutionName}</h3>
                </div>
                <div className="text-right font-mono text-xs text-stone-400">
                  <p>Ref: {activeCert.referenceKey}</p>
                  <p className="editorial-tag text-[10px] text-stone-500 mt-0.5">Block #{activeCert.blockNumber}</p>
                </div>
              </div>

              <div className="py-2 space-y-3">
                <p className="editorial-tag text-[10px] font-mono text-stone-500 uppercase">AWARDED TO</p>
                <p className="text-2xl font-bold text-emerald-400 font-mono">{activeCert.studentName}</p>
                <p className="text-xs text-stone-400 font-mono">
                  Roll / Reg No: <span className="text-stone-200 font-bold">{activeCert.registerNumber}</span>
                </p>

                <div className="pt-4 border-t border-stone-800">
                  <p className="text-base font-extrabold text-stone-100">{activeCert.degree}</p>
                  <p className="text-xs text-stone-400 font-mono">{activeCert.department}</p>
                  <p className="text-xs text-stone-300 font-mono mt-1">
                    Graduation Score: <span className="font-bold text-emerald-400">{activeCert.cgpa}</span>
                  </p>
                </div>
              </div>

              {/* Cryptographic Hashes */}
              <div className="p-4 rounded bg-[#050505] border border-stone-800 space-y-2 text-xs font-mono">
                <div>
                  <span className="editorial-tag text-[9px] text-stone-500 block uppercase">SHA-256 Digest</span>
                  <span className="text-stone-300 text-[11px] break-all block">{activeCert.sha256Hash}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="editorial-tag text-[9px] text-stone-500 block uppercase">IPFS CID</span>
                    <span className="text-emerald-400 text-[11px] font-mono">{activeCert.ipfsCid}</span>
                  </div>
                  <a
                    href={`https://ipfs.io/ipfs/${activeCert.ipfsCid}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded bg-stone-900 hover:bg-stone-800 text-emerald-400 border border-stone-800 transition-all"
                    title="Open IPFS Record"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>[DOWNLOAD PRINT COPY]</span>
                </button>

                <button
                  onClick={() => {
                    const url = `${window.location.origin}/?verify=${activeCert.referenceKey}`;
                    navigator.clipboard.writeText(url);
                    alert('Public verification link copied to clipboard!');
                  }}
                  className="px-4 py-2.5 rounded bg-stone-900 hover:bg-stone-800 text-stone-200 flex items-center space-x-2 border border-stone-800"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" />
                  <span>[SHARE VERIFICATION URL]</span>
                </button>

                {activeCert.status === 'VERIFIED' && (
                  <button
                    onClick={() => {
                      setCorrectionCgpa(activeCert.cgpa);
                      setCorrectionDegree(activeCert.degree);
                      setShowCorrectionForm(!showCorrectionForm);
                    }}
                    className="px-4 py-2.5 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 flex items-center space-x-2 border border-amber-500/30"
                  >
                    <AlertCircle className="w-4 h-4" />
                    <span>[REQUEST CORRECTION]</span>
                  </button>
                )}
              </div>

              {showCorrectionForm && (
                <div className="p-4 rounded bg-[#050505] border border-amber-500/40 space-y-3 text-xs font-mono">
                  <p className="font-bold text-amber-400 uppercase">Defective Certificate Correction Request (Section III-F)</p>
                  <input
                    type="text"
                    value={correctionReason}
                    onChange={(e) => setCorrectionReason(e.target.value)}
                    placeholder="Reason (e.g., Typo in CGPA or Degree title)"
                    className="w-full px-3 py-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-100"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={correctionCgpa}
                      onChange={(e) => setCorrectionCgpa(e.target.value)}
                      placeholder="Corrected CGPA"
                      className="px-3 py-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-100"
                    />
                    <input
                      type="text"
                      value={correctionDegree}
                      onChange={(e) => setCorrectionDegree(e.target.value)}
                      placeholder="Corrected Degree"
                      className="px-3 py-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-100"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={async () => {
                        if (!correctionReason.trim()) return;
                        await requestCertificateCorrection({
                          certificateId: activeCert.id,
                          reason: correctionReason,
                          requestedChanges: {
                            cgpa: correctionCgpa || undefined,
                            degree: correctionDegree || undefined,
                          },
                        });
                        setCorrectionMsg('Correction request submitted to issuing university!');
                        setCorrectionReason('');
                        setShowCorrectionForm(false);
                      }}
                      className="px-4 py-2 rounded bg-amber-500 hover:bg-amber-400 text-black font-bold"
                    >
                      Submit Request
                    </button>
                    <button
                      onClick={() => setShowCorrectionForm(false)}
                      className="px-3 py-2 rounded bg-stone-900 text-stone-400 border border-stone-800"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {correctionMsg && (
                <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                  {correctionMsg}
                </div>
              )}

              {correctionRequests.filter(r => r.certificateId === activeCert.id).length > 0 && (
                <div className="p-3 rounded bg-stone-900/60 border border-stone-800 text-xs font-mono space-y-1">
                  <p className="text-stone-400 uppercase text-[10px]">Correction History</p>
                  {correctionRequests.filter(r => r.certificateId === activeCert.id).map(req => (
                    <div key={req.id} className="flex items-center justify-between text-stone-300">
                      <span>{req.reason}</span>
                      <span className={req.status === 'APPROVED' ? 'text-emerald-400' : req.status === 'REJECTED' ? 'text-rose-400' : 'text-amber-400'}>
                        {req.status} {req.replacementReferenceKey ? `→ ${req.replacementReferenceKey}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}
        </div>

        {/* Apply to Employer Portal */}
        <div className="space-y-6">
          
          <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-4 shadow-xl">
            <div className="flex items-center space-x-2 pb-3 border-b border-stone-800">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">Apply to Employers</h3>
            </div>

            <p className="text-xs text-stone-400">
              Directly attach your on-chain verified degree to job applications. Employers verify instantly with zero manual paperwork.
            </p>

            {appSuccessMessage && (
              <div className="p-3 rounded bg-[#050505] border border-emerald-500/50 text-emerald-400 text-xs flex items-center space-x-2 font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{appSuccessMessage}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Select Target Employer</label>
                <select
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                >
                  {companies.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.companyName || c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Target Job Role</label>
                <input
                  type="text"
                  value={jobPosition}
                  onChange={(e) => setJobPosition(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Attached Credential</label>
                <div className="p-2.5 rounded bg-[#050505] border border-stone-800 text-emerald-400 font-mono text-xs flex items-center justify-between">
                  <span className="truncate">{activeCert?.degree}</span>
                  <span className="editorial-tag text-[9px] font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {activeCert?.referenceKey}
                  </span>
                </div>
              </div>

              <button
                id="btn-submit-job-application"
                onClick={handleApply}
                disabled={isApplying}
                className="w-full py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-all flex items-center justify-center space-x-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>SUBMIT VERIFIED CREDENTIALS</span>
              </button>
            </div>
          </div>

          {/* Submitted Applications History */}
          <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-3 shadow-xl">
            <h3 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">Application Tracking History</h3>

            <div className="space-y-2">
              {studentApplications.length === 0 ? (
                <p className="text-xs text-stone-500 py-3 text-center font-mono">No submitted applications yet.</p>
              ) : (
                studentApplications.map(app => (
                  <div key={app.id} className="p-3 rounded bg-[#050505] border border-stone-800 text-xs space-y-1 font-mono">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-200">{app.companyName}</span>
                      <span className="editorial-tag px-2 py-0.5 text-[9px] bg-stone-900 text-emerald-400 border border-stone-800 rounded">
                        {app.status}
                      </span>
                    </div>
                    <p className="text-stone-400 text-[11px] font-sans">{app.jobPosition}</p>
                    <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1">
                      <span>Ref: {app.referenceKey}</span>
                      <span>Result: <b className="text-emerald-400">{app.verificationResult || 'Valid'}</b></span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
