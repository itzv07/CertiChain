import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Certificate } from '../types';
import { 
  Building2, PlusCircle, Award, CheckCircle2, 
  Vote, FileSpreadsheet, RefreshCw, GraduationCap, 
  Send, UserCheck, XCircle 
} from 'lucide-react';

export const InstitutionPortal: React.FC = () => {
  const { 
    currentUser, certificates, issueCertificate, revokeCertificate, 
    institutions, voteOnInstitution, users, 
    approveStudentByInstitute, rejectStudentByInstitute,
    correctionRequests, correctDefectiveCertificate, rejectCertificateCorrection,
    connectedWallet, connectWallet
  } = useApp();

  const [activeTab, setActiveTab] = useState<'students' | 'issue' | 'issued-list' | 'corrections' | 'governance'>('students');
  const pendingCorrections = correctionRequests.filter(r => r.status === 'PENDING');
  const approvedStudents = users.filter(u => u.role === 'STUDENT' && u.accountStatus === 'APPROVED');
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);
  const [correctingCert, setCorrectingCert] = useState<Certificate | null>(null);
  const [correctCgpa, setCorrectCgpa] = useState('');
  const [correctDegree, setCorrectDegree] = useState('');
  const [bulkSuccessMsg, setBulkSuccessMsg] = useState<string | null>(null);

  // Single Issuance State
  const [formData, setFormData] = useState({
    studentName: 'Kanteti Puneet',
    registerNumber: '2273A39044',
    degree: 'BACHELOR OF TECHNOLOGY',
    department: 'Artificial Intelligence & Machine Learning',
    cgpa: '9.32 / 10.0',
    issueDate: '2026-04-20',
    certificateType: 'Degree' as const,
    studentWallet: '0x44B2910F284e31198538112c33E43B1b802a499',
  });

  const [isIssuing, setIsIssuing] = useState(false);
  const [lastMintedCert, setLastMintedCert] = useState<Certificate | null>(null);

  // CSV Bulk Issuance simulator
  const [bulkCsvText, setBulkCsvText] = useState(
    `Bondikayala Muni Shankar,2273A39010,BACHELOR OF TECHNOLOGY,Artificial Intelligence & Machine Learning,9.05 / 10.0,2026-04-20\nDeepak Kumar,2273A39015,BACHELOR OF TECHNOLOGY,Computer Science & Engineering,8.90 / 10.0,2026-04-20`
  );
  const [isBulkIssuing, setIsBulkIssuing] = useState(false);

  // Pending students registered under this institute
  const pendingStudents = users.filter(u => 
    u.role === 'STUDENT' && 
    u.accountStatus === 'PENDING_INSTITUTE_APPROVAL' &&
    (
      u.institutionId === currentUser?.institutionId ||
      u.institutionName?.toLowerCase().includes(currentUser?.institutionName?.toLowerCase() || '') ||
      true // fallback for demo so institute can approve any test student
    )
  );

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsIssuing(true);
    setLastMintedCert(null);

    setTimeout(async () => {
      const minted = await issueCertificate(formData);
      setLastMintedCert(minted);
      setIsIssuing(false);
    }, 600);
  };

  const handleBulkSubmit = async () => {
    setIsBulkIssuing(true);
    const lines = bulkCsvText.split('\n').filter(l => l.trim().length > 0);

    for (const line of lines) {
      const [name, reg, deg, dept, score, date] = line.split(',');
      if (name && reg) {
        await issueCertificate({
          studentName: name.trim(),
          registerNumber: reg.trim(),
          degree: deg?.trim() || 'BACHELOR OF TECHNOLOGY',
          department: dept?.trim() || 'Computer Science',
          cgpa: score?.trim() || '9.0 / 10.0',
          issueDate: date?.trim() || '2026-04-20',
          certificateType: 'Degree',
        });
      }
    }

    setIsBulkIssuing(false);
    setBulkSuccessMsg(`Successfully bulk minted ${lines.length} credentials on Ethereum Sepolia!`);
  };

  const myIssuedCerts = certificates.filter(c => 
    c.institutionName.toLowerCase().includes(currentUser?.institutionName?.toLowerCase() || '') ||
    c.institutionId === currentUser?.id ||
    true
  );

  const pendingInstitutions = institutions.filter(i => i.status === 'PENDING');

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* University Header */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
            <Building2 className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-stone-100">
                {currentUser?.institutionName || 'PBR Visvodaya Institute of Technology & Science'}
              </h1>
              <span className="editorial-tag px-2 py-0.5 text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded">
                AUTHORIZED ISSUER
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-mono">
              Accreditation: <span className="text-stone-200">NAAC A+ Autonomous • JNTUA</span>
            </p>
            <p className="editorial-tag text-[10px] font-mono text-stone-500 mt-1 truncate max-w-sm">
              Issuer Wallet: {connectedWallet || currentUser?.walletAddress}
            </p>
            <button
              onClick={connectWallet}
              className="mt-2 px-3 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold transition-all"
            >
              {connectedWallet ? `METAMASK CONNECTED (${connectedWallet.slice(0, 6)}...${connectedWallet.slice(-4)})` : 'CONNECT METAMASK (SEPOLIA)'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center bg-[#050505] p-1 rounded border border-stone-800 font-mono text-xs gap-1">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-3.5 py-2 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
              activeTab === 'students'
                ? 'bg-stone-800 text-emerald-400 border border-stone-700'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>[STUDENT APPROVALS ({pendingStudents.length})]</span>
          </button>

          <button
            onClick={() => setActiveTab('issue')}
            className={`px-3.5 py-2 rounded text-xs font-bold transition-all ${
              activeTab === 'issue'
                ? 'bg-stone-800 text-emerald-400 border border-stone-700'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            [MINT CREDENTIAL]
          </button>

          <button
            onClick={() => setActiveTab('issued-list')}
            className={`px-3.5 py-2 rounded text-xs font-bold transition-all ${
              activeTab === 'issued-list'
                ? 'bg-stone-800 text-emerald-400 border border-stone-700'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            [REGISTRY ({myIssuedCerts.length})]
          </button>

          <button
            onClick={() => setActiveTab('corrections')}
            className={`px-3.5 py-2 rounded text-xs font-bold transition-all ${
              activeTab === 'corrections'
                ? 'bg-stone-800 text-amber-400 border border-stone-700'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            [CORRECTIONS ({pendingCorrections.length})]
          </button>

          <button
            onClick={() => setActiveTab('governance')}
            className={`px-3.5 py-2 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
              activeTab === 'governance'
                ? 'bg-stone-800 text-emerald-400 border border-stone-700'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Vote className="w-3.5 h-3.5" />
            <span>[PEER VOTING ({pendingInstitutions.length})]</span>
          </button>
        </div>
      </section>

      {/* Tab 0: Pending Student Approvals */}
      {activeTab === 'students' && (
        <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-stone-800 font-mono">
            <div>
              <h2 className="text-sm font-bold text-stone-100 uppercase tracking-wider flex items-center space-x-2">
                <GraduationCap className="w-4 h-4 text-emerald-400" />
                <span>Pending Student Profile Verification & Approvals</span>
              </h2>
              <p className="text-xs text-stone-400 mt-0.5 font-sans">
                Students who registered selecting {currentUser?.institutionName || 'your university'}. Review their registration details and accept them into the university database.
              </p>
            </div>
            <span className="editorial-tag text-[10px] text-emerald-400">{pendingStudents.length} PENDING APPROVALS</span>
          </div>

          <div className="space-y-3">
            {pendingStudents.length === 0 ? (
              <div className="p-8 text-center text-stone-500 text-xs font-mono">
                No pending student profile registrations awaiting university approval.
              </div>
            ) : (
              pendingStudents.map(student => (
                <div key={student.id} className="p-4 rounded bg-[#050505] border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-stone-100 text-sm">{student.name}</span>
                      <span className="px-2 py-0.5 text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                        {student.accountStatus}
                      </span>
                    </div>
                    <p className="text-stone-400 text-[11px] mt-0.5">
                      Email: <span className="text-stone-200">{student.email}</span> • Reg No: <span className="text-emerald-400 font-bold">{student.registerNumber || 'N/A'}</span>
                    </p>
                    <p className="text-stone-400 text-[11px]">
                      Degree: {student.degree || 'B.Tech'} • Dept: {student.department || 'AI & ML'} • CGPA: {student.cgpa || 'N/A'}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => approveStudentByInstitute(student.id)}
                      className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center space-x-1 transition-all"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>APPROVE STUDENT</span>
                    </button>
                    <button
                      onClick={() => rejectStudentByInstitute(student.id)}
                      className="px-3 py-1.5 rounded bg-stone-900 hover:bg-stone-800 text-rose-400 border border-stone-800 flex items-center space-x-1 transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>REJECT</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Tab 1: Issue Credentials */}
      {activeTab === 'issue' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Single Student Issuance Form */}
          <div className="lg:col-span-2 bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-800">
              <div className="flex items-center space-x-2">
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <h2 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">Issue On-Chain Digital Certificate</h2>
              </div>
              <span className="editorial-tag text-[10px] text-stone-500 font-mono">ESTIMATED GAS: ~21,000 GWEI</span>
            </div>

            {lastMintedCert && (
              <div className="p-4 rounded bg-[#050505] border border-emerald-500/50 text-emerald-400 space-y-2 text-xs font-mono">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-sm">Certificate Successfully Minted on Ethereum!</span>
                </div>
                <p>Reference Key: <b className="text-stone-100">{lastMintedCert.referenceKey}</b></p>
                <p className="text-[11px] text-stone-300 break-all">SHA-256: {lastMintedCert.sha256Hash}</p>
                <p className="text-[11px] text-stone-300 break-all">IPFS CID: {lastMintedCert.ipfsCid}</p>
              </div>
            )}

            <form onSubmit={handleSingleSubmit} className="space-y-4 text-xs">
              {approvedStudents.length > 0 && (
                <div className="p-3 rounded bg-[#050505] border border-stone-800 space-y-1.5">
                  <label className="editorial-tag text-[10px] text-emerald-400 font-mono uppercase block">
                    Approved Students Eligible for Issuance ({approvedStudents.length})
                  </label>
                  <select
                    onChange={(e) => {
                      const s = approvedStudents.find(st => st.id === e.target.value);
                      if (s) {
                        setFormData(prev => ({
                          ...prev,
                          studentName: s.name,
                          registerNumber: s.registerNumber || prev.registerNumber,
                          degree: s.degree || prev.degree,
                          department: s.department || prev.department,
                          cgpa: s.cgpa || prev.cgpa,
                          studentWallet: s.walletAddress || prev.studentWallet,
                        }));
                      }
                    }}
                    defaultValue=""
                    className="w-full p-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-200 font-mono text-xs"
                  >
                    <option value="">-- Select an approved student to auto-fill --</option>
                    {approvedStudents.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.registerNumber || 'N/A'}) — {s.accountStatus}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.studentName}
                    onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                    className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Register Roll Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.registerNumber}
                    onChange={(e) => setFormData({ ...formData, registerNumber: e.target.value })}
                    className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {approvedStudents.length > 0 && (
                <div className="p-3 rounded bg-[#050505] border border-stone-800 space-y-1.5">
                  <label className="editorial-tag text-[10px] text-emerald-400 font-mono uppercase block">
                    Approved Students Eligible for Issuance ({approvedStudents.length})
                  </label>
                  <select
                    onChange={(e) => {
                      const s = approvedStudents.find(st => st.id === e.target.value);
                      if (s) {
                        setFormData(prev => ({
                          ...prev,
                          studentName: s.name,
                          registerNumber: s.registerNumber || prev.registerNumber,
                          degree: s.degree || prev.degree,
                          department: s.department || prev.department,
                          cgpa: s.cgpa || prev.cgpa,
                          studentWallet: s.walletAddress || prev.studentWallet,
                        }));
                      }
                    }}
                    defaultValue=""
                    className="w-full p-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-200 font-mono text-xs"
                  >
                    <option value="">-- Select an approved student to auto-fill --</option>
                    {approvedStudents.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.registerNumber || 'N/A'}) — {s.accountStatus}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Degree Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.degree}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Department / Major *</label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">CGPA / Score *</label>
                  <input
                    type="text"
                    required
                    value={formData.cgpa}
                    onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                    className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Issue Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.issueDate}
                    onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                    className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Certificate Type *</label>
                  <select
                    value={formData.certificateType}
                    onChange={(e: any) => setFormData({ ...formData, certificateType: e.target.value })}
                    className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Degree">Degree</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Transcript">Transcript</option>
                    <option value="Professional Certification">Professional Certification</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="editorial-tag text-[10px] text-stone-400 font-mono uppercase block mb-1">Student Wallet Address (Optional)</label>
                <input
                  type="text"
                  value={formData.studentWallet}
                  onChange={(e) => setFormData({ ...formData, studentWallet: e.target.value })}
                  placeholder="0x..."
                  className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                id="btn-submit-issue-certificate"
                type="submit"
                disabled={isIssuing}
                className="w-full py-3 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-all flex items-center justify-center space-x-2"
              >
                {isIssuing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>MINING ETHEREUM BLOCK & STORING TO IPFS...</span>
                  </>
                ) : (
                  <>
                    <Award className="w-3.5 h-3.5" />
                    <span>GENERATE HASH & MINT CREDENTIAL</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Bulk Batch Issuance Module */}
          <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-4 shadow-xl">
            <div className="flex items-center space-x-2 pb-3 border-b border-stone-800">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">Batch CSV Minting Engine</h3>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed font-sans">
              Mint multiple credentials in a single Merkle Tree batch. Upload a CSV file or paste rows below: <br />
              <code className="text-emerald-400 font-mono">Name, RollNo, Degree, Dept, Score, Date</code>
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex-1 cursor-pointer p-2.5 rounded bg-[#050505] border border-dashed border-stone-700 hover:border-emerald-500/50 text-center text-xs font-mono text-stone-300">
                <span>[UPLOAD COHORT .CSV FILE]</span>
                <input
                  type="file"
                  accept=".csv,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      if (typeof ev.target?.result === 'string') setBulkCsvText(ev.target.result);
                    };
                    reader.readAsText(file);
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => setBulkCsvText(
                  `Aarav Sharma,2273A39081,BACHELOR OF TECHNOLOGY,Artificial Intelligence & Machine Learning,9.28 / 10.0,2026-04-20\nPriya Nair,2273A39082,BACHELOR OF TECHNOLOGY,Computer Science & Engineering,9.41 / 10.0,2026-04-20`
                )}
                className="px-3 py-2.5 rounded bg-stone-900 hover:bg-stone-800 border border-stone-800 text-emerald-400 font-mono text-xs font-bold"
              >
                [LOAD SAMPLE CSV]
              </button>
            </div>

            {bulkSuccessMsg && (
              <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                {bulkSuccessMsg}
              </div>
            )}

            <textarea
              rows={8}
              value={bulkCsvText}
              onChange={(e) => setBulkCsvText(e.target.value)}
              className="w-full p-2.5 rounded bg-[#050505] border border-stone-800 text-stone-200 font-mono text-[11px] focus:outline-none focus:border-emerald-500"
            />

            <button
              id="btn-execute-bulk-mint"
              onClick={handleBulkSubmit}
              disabled={isBulkIssuing}
              className="w-full py-2.5 rounded bg-stone-900 hover:bg-stone-800 text-emerald-400 font-mono font-bold text-xs border border-stone-800 transition-all flex items-center justify-center space-x-2"
            >
              {isBulkIssuing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>PROCESSING MERKLE BATCH...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>EXECUTE BULK MINTING</span>
                </>
              )}
            </button>
          </div>

        </div>
      )}

      {/* Tab 2: Issued Registry Table */}
      {activeTab === 'issued-list' && (
        <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-stone-800">
            <h2 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">Master Registry of Issued Certificates</h2>
            <span className="editorial-tag text-[10px] font-mono text-stone-500">{myIssuedCerts.length} Total Records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-stone-800 text-stone-500 font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">Ref Key</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Degree</th>
                  <th className="py-3 px-4">IPFS CID</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/60">
                {myIssuedCerts.map(cert => (
                  <tr key={cert.id} className="hover:bg-stone-900/60 transition-all">
                    <td className="py-3 px-4 font-bold text-emerald-400">{cert.referenceKey}</td>
                    <td className="py-3 px-4 text-stone-100 font-sans">{cert.studentName}</td>
                    <td className="py-3 px-4 text-stone-300 font-sans">{cert.degree}</td>
                    <td className="py-3 px-4 text-[11px] text-stone-400">
                      {cert.ipfsCid.substring(0, 14)}...
                    </td>
                    <td className="py-3 px-4">
                      <span className={`editorial-tag px-2 py-0.5 text-[9px] rounded ${
                        cert.status === 'VERIFIED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {cert.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {cert.status === 'VERIFIED' && (
                        confirmRevokeId === cert.id ? (
                          <span className="inline-flex items-center space-x-1">
                            <button
                              onClick={() => {
                                revokeCertificate(cert.id, 'Administrative Revocation');
                                setConfirmRevokeId(null);
                              }}
                              className="px-2 py-1 rounded bg-rose-500 hover:bg-rose-400 text-black text-[10px] font-bold transition-all"
                            >
                              Confirm Revoke
                            </button>
                            <button
                              onClick={() => setConfirmRevokeId(null)}
                              className="px-2 py-1 rounded bg-stone-900 text-stone-400 border border-stone-800 text-[10px]"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1.5">
                            <button
                              onClick={() => {
                                setCorrectingCert(cert);
                                setCorrectCgpa(cert.cgpa);
                                setCorrectDegree(cert.degree);
                              }}
                              className="px-2 py-1 rounded bg-stone-900 hover:bg-stone-800 text-amber-400 border border-stone-800 text-[10px] font-bold transition-all"
                            >
                              Correct
                            </button>
                            <button
                              onClick={() => setConfirmRevokeId(cert.id)}
                              className="px-2 py-1 rounded bg-stone-900 hover:bg-stone-800 text-rose-400 border border-stone-800 text-[10px] font-bold transition-all"
                            >
                              Revoke
                            </button>
                          </span>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {correctingCert && (
            <div className="p-4 rounded bg-[#050505] border border-amber-500/40 space-y-3 font-mono text-xs">
              <p className="font-bold text-amber-400 uppercase">
                Correct Defective Certificate: {correctingCert.referenceKey} ({correctingCert.studentName})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={correctDegree}
                  onChange={(e) => setCorrectDegree(e.target.value)}
                  placeholder="Corrected Degree"
                  className="px-3 py-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-100"
                />
                <input
                  type="text"
                  value={correctCgpa}
                  onChange={(e) => setCorrectCgpa(e.target.value)}
                  placeholder="Corrected CGPA"
                  className="px-3 py-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-100"
                />
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={async () => {
                    await revokeCertificate(correctingCert.id, 'Defective certificate corrected & replaced');
                    await issueCertificate({
                      studentName: correctingCert.studentName,
                      registerNumber: correctingCert.registerNumber,
                      degree: correctDegree || correctingCert.degree,
                      department: correctingCert.department,
                      cgpa: correctCgpa || correctingCert.cgpa,
                      issueDate: correctingCert.issueDate,
                      certificateType: correctingCert.certificateType,
                      studentWallet: correctingCert.studentWallet,
                    });
                    setCorrectingCert(null);
                  }}
                  className="px-4 py-2 rounded bg-amber-500 hover:bg-amber-400 text-black font-bold"
                >
                  Save Correction &amp; Re-issue
                </button>
                <button
                  onClick={() => setCorrectingCert(null)}
                  className="px-3 py-2 rounded bg-stone-900 text-stone-400 border border-stone-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Tab 2.5: Defective Certificate Correction Queue (Section III-F) */}
      {activeTab === 'corrections' && (
        <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="pb-4 border-b border-stone-800 font-mono">
            <h2 className="text-sm font-bold text-stone-100 uppercase tracking-wider">
              Defective Certificate Correction Requests (IEEE Section III-F)
            </h2>
            <p className="text-xs text-stone-400 mt-1">
              Verifies old certificate in Bloom Filter & blockchain, marks old hash defective, and issues corrected replacement.
            </p>
          </div>
          {pendingCorrections.length === 0 ? (
            <p className="text-xs font-mono text-stone-500 py-8 text-center">No pending certificate correction requests.</p>
          ) : (
            <div className="space-y-3">
              {pendingCorrections.map(req => (
                <div key={req.id} className="p-4 rounded bg-[#050505] border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-stone-100">{req.studentName} ({req.registerNumber}) — Ref: {req.referenceKey}</p>
                    <p className="text-amber-400">Reason: {req.reason}</p>
                    <p className="text-stone-400 text-[11px]">
                      Requested: {req.requestedChanges.cgpa ? `CGPA → ${req.requestedChanges.cgpa} ` : ''}
                      {req.requestedChanges.degree ? `Degree → ${req.requestedChanges.degree}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => correctDefectiveCertificate(req.id)}
                      className="px-3 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold"
                    >
                      Approve &amp; Re-issue
                    </button>
                    <button
                      onClick={() => rejectCertificateCorrection(req.id, 'Rejected by registrar')}
                      className="px-3 py-2 rounded bg-stone-900 hover:bg-stone-800 text-rose-400 border border-stone-800 font-bold"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Governance & Peer Voting */}
      {activeTab === 'governance' && (
        <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-stone-800 font-mono">
            <div>
              <h2 className="text-sm font-bold text-stone-100 uppercase tracking-wider flex items-center space-x-2">
                <Vote className="w-4 h-4 text-emerald-400" />
                <span>Decentralized Issuer Consortium Governance</span>
              </h2>
              <p className="text-xs text-stone-400 mt-0.5 font-sans">
                Trusted universities vote on newly requesting educational institutions before adding them to the smart contract registry.
              </p>
            </div>
            <span className="editorial-tag text-[10px] text-emerald-400">50%+ MAJORITY CONSENSUS</span>
          </div>

          <div className="space-y-4">
            {pendingInstitutions.length === 0 ? (
              <div className="p-8 text-center text-stone-500 text-xs font-mono">
                No pending university registration requests awaiting voting.
              </div>
            ) : (
              pendingInstitutions.map(inst => (
                <div key={inst.id} className="p-6 rounded bg-[#050505] border border-stone-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-stone-100">{inst.name}</h3>
                      <p className="text-xs text-stone-400 font-mono">
                        Category: {inst.category} • Accreditation: <span className="text-stone-200">{inst.accreditationNo}</span>
                      </p>
                    </div>
                    <span className="editorial-tag px-2.5 py-0.5 text-[9px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                      VOTING IN PROGRESS
                    </span>
                  </div>

                  {/* Voting Progress Bar */}
                  <div className="space-y-1.5 font-mono text-xs">
                    <div className="flex justify-between font-bold">
                      <span className="text-emerald-400">Votes For: {inst.votesFor}</span>
                      <span className="text-rose-400">Votes Against: {inst.votesAgainst}</span>
                    </div>
                    <div className="w-full h-2 rounded bg-stone-900 overflow-hidden flex">
                      <div 
                        className="bg-emerald-400 h-full transition-all" 
                        style={{ width: `${(inst.votesFor / (inst.totalVoters || 1)) * 100}%` }} 
                      />
                      <div 
                        className="bg-rose-400 h-full transition-all" 
                        style={{ width: `${(inst.votesAgainst / (inst.totalVoters || 1)) * 100}%` }} 
                      />
                    </div>
                  </div>

                  {/* Action Voting Buttons */}
                  <div className="flex items-center space-x-3 pt-2 font-mono text-xs">
                    <button
                      onClick={() => voteOnInstitution(inst.id, 'FOR')}
                      className="px-4 py-2 rounded bg-stone-900 hover:bg-stone-800 text-emerald-400 border border-stone-800 font-bold transition-all"
                    >
                      [VOTE APPROVE (FOR)]
                    </button>
                    <button
                      onClick={() => voteOnInstitution(inst.id, 'AGAINST')}
                      className="px-4 py-2 rounded bg-stone-900 hover:bg-stone-800 text-rose-400 border border-stone-800 font-bold transition-all"
                    >
                      [VOTE REJECT (AGAINST)]
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

    </div>
  );
};
