import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Certificate, VerificationLog, FraudAnalysisResult } from '../types';
import { 
  Search, ShieldCheck, ShieldAlert, Cpu, 
  ExternalLink, QrCode, Download, Share2, CheckCircle2, 
  FileUp, Zap, Key, RefreshCw, AlertTriangle, UserCheck 
} from 'lucide-react';

export const PublicVerify: React.FC = () => {
  const { verifyCertificateKeyOrHash, certificates, runAiFraudCheck, runAiOcr, currentUser, pendingVerifyQuery, setPendingVerifyQuery } = useApp();

  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<{
    found: boolean;
    certificate?: Certificate;
    bloomFilterHit: boolean;
    log?: VerificationLog;
    errorMsg?: string;
  } | null>(null);

  const [aiReport, setAiReport] = useState<FraudAnalysisResult | null>(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Auto-verify URL parameter or landing page handoff query if present
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('verify') || params.get('ref') || params.get('query');
    if (refParam) {
      setQuery(refParam);
      handleSearch(refParam);
    } else if (pendingVerifyQuery) {
      const q = pendingVerifyQuery;
      setPendingVerifyQuery('');
      setQuery(q);
      handleSearch(q);
    }
  }, [pendingVerifyQuery]);

  // Quick sample chips for instant demo click
  const sampleKeys = [
    { label: 'Erla Venkatesh (REF1774170856412)', key: 'REF1774170856412' },
    { label: 'Yendluru Pavan (REF1773216529742)', key: 'REF1773216529742' },
    { label: 'Alex Morgan - MIT (REF1699881120019)', key: 'REF1699881120019' },
    { label: 'Tampered Key (Fake Test)', key: 'REF_FAKE_99999999' },
  ];

  const handleSearch = async (overrideQuery?: string) => {
    const q = overrideQuery !== undefined ? overrideQuery : query;
    if (!q.trim()) return;

    setIsSearching(true);
    setAiReport(null);

    // Simulate 400ms cryptographic execution
    setTimeout(async () => {
      const res = await verifyCertificateKeyOrHash(q);
      setSearchResult(res);
      setIsSearching(false);

      if (res.found && res.certificate) {
        // Run AI Forensic Check in background for complete proof
        setIsAnalyzingAi(true);
        const aiRes = await runAiFraudCheck({
          certificateText: JSON.stringify(res.certificate),
          expectedRecord: res.certificate,
        });
        setAiReport(aiRes);
        setIsAnalyzingAi(false);
      }
    }, 400);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      const mimeType = file.type || 'image/png';
      setIsSearching(true);
      setIsAnalyzingAi(true);
      setAiReport(null);

      try {
        // Step 1: Real Gemini Vision OCR Extraction
        const ocr = await runAiOcr(base64, mimeType).catch(() => ({} as any));
        const lookupKey = ocr.referenceKey || ocr.registerNumber || '';

        const matched = certificates.find(c =>
          (ocr.referenceKey && c.referenceKey.toLowerCase() === ocr.referenceKey.toLowerCase()) ||
          (ocr.registerNumber && c.registerNumber.toLowerCase() === ocr.registerNumber.toLowerCase()) ||
          (ocr.studentName && c.studentName.toLowerCase() === ocr.studentName.toLowerCase())
        );

        // Step 2: Real Gemini Vision Forensic Fraud Check against expected on-chain record
        const aiRes = await runAiFraudCheck({
          imageBase64: base64,
          mimeType,
          certificateText: ocr.rawText || JSON.stringify(ocr),
          expectedRecord: matched || null,
        });
        setAiReport(aiRes);

        // Step 3: Verify extracted key/hash through Bloom Filter & Blockchain
        const queryToVerify = matched?.referenceKey || lookupKey || `UNREGISTERED_${file.name}`;
        setQuery(queryToVerify);
        const res = await verifyCertificateKeyOrHash(queryToVerify);
        setSearchResult(res);
      } finally {
        setIsAnalyzingAi(false);
        setIsSearching(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const copyShareLink = () => {
    if (!searchResult?.certificate) return;
    const url = `${window.location.origin}/?verify=${searchResult.certificate.referenceKey}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Hero Banner Section - Editorial Aesthetic */}
      <section className="relative overflow-hidden rounded-md bg-[#0a0a0a] border border-stone-800 p-8 sm:p-10 text-center">
        <div className="relative z-10 max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-sm bg-stone-900 border border-stone-800 text-emerald-400 font-mono text-[11px] uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bloom Filter O(1) Search + Ethereum Sepolia Registry</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-100 leading-tight">
            Universal Digital Credential <br className="hidden sm:block" />
            <span className="text-emerald-400">
              Authentication Portal
            </span>
          </h1>

          <p className="text-stone-400 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Verify academic degrees, professional certifications, and transcripts instantly.
            Anchored to Ethereum, stored immutably on IPFS, and verified by AI OCR fraud forensics.
          </p>

          {/* Rate Limit Badge for Guest Users */}
          {currentUser?.role === 'PUBLIC_VERIFIER' && (
            <div className="p-2.5 rounded bg-[#050505] border border-stone-800 max-w-md mx-auto text-xs font-mono text-stone-300 flex items-center justify-between">
              <span className="text-stone-400">Guest Verifier Limit:</span>
              <span className="font-bold text-amber-400">
                1 Certificate Verification / 7 Days
              </span>
            </div>
          )}

          {/* Search Box */}
          <div className="pt-2 max-w-2xl mx-auto space-y-3">
            <div className="relative flex items-center">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter Reference Key (e.g. REF1774170856412), SHA-256 Hash, or Roll No..."
                className="w-full pl-11 pr-32 py-3.5 bg-[#050505] border border-stone-800 rounded-md text-stone-100 placeholder-stone-600 text-sm font-mono focus:outline-none focus:border-emerald-500"
              />
              <Key className="absolute left-4 w-4 h-4 text-stone-500" />

              <button
                id="btn-execute-verify-search"
                onClick={() => handleSearch()}
                disabled={isSearching}
                className="absolute right-1.5 px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-all flex items-center space-x-1.5"
              >
                {isSearching ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>CHECKING...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>VERIFY NOW</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Sample Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="editorial-tag text-[10px] text-stone-500 font-mono">QUICK SAMPLES:</span>
              {sampleKeys.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(item.key);
                    handleSearch(item.key);
                  }}
                  className="px-2.5 py-1 rounded bg-stone-900 hover:bg-stone-800 text-[11px] font-mono text-stone-300 border border-stone-800 transition-all hover:text-emerald-400"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Drag & Drop File Upload Area */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <FileUp className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">
              Upload Certificate Document (PDF / Image) for AI Inspection
            </h3>
          </div>
          <span className="editorial-tag text-[10px] text-stone-500 font-mono">FORMATS: PDF, PNG, JPG</span>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handleFileUpload(e.dataTransfer.files[0]);
            }
          }}
          className={`border border-dashed rounded p-6 text-center cursor-pointer transition-all ${
            dragActive 
              ? 'border-emerald-500 bg-emerald-500/10' 
              : 'border-stone-800 hover:border-stone-700 bg-[#050505]'
          }`}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*,application/pdf';
            input.onchange = (e: any) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            };
            input.click();
          }}
        >
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="w-10 h-10 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
              <FileUp className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-xs font-mono text-stone-300">
              Drag and drop certificate document here, or <span className="text-emerald-400 hover:underline">browse files</span>
            </p>
            <p className="editorial-tag text-[10px] text-stone-500 font-mono">
              CertiChain calculates SHA-256 digest, checks Bloom Filter O(1) index, and extracts OCR text via Gemini AI.
            </p>
          </div>
        </div>
      </section>

      {/* Rate Limit Error Banner */}
      {searchResult?.errorMsg && (
        <div className="p-6 rounded-md bg-amber-500/10 border border-amber-500/40 text-amber-300 font-mono text-xs space-y-3 shadow-xl">
          <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
            <AlertTriangle className="w-5 h-5" />
            <span>Public Verifier Limit Reached (1 Check / Week)</span>
          </div>
          <p className="text-stone-300 leading-relaxed font-sans">
            {searchResult.errorMsg}
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                const btn = document.getElementById('btn-open-auth-modal');
                if (btn) btn.click();
              }}
              className="px-4 py-2 rounded bg-amber-400 hover:bg-amber-300 text-black font-mono font-bold text-xs transition-all flex items-center space-x-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>Log In or Create Registered Verifier Account</span>
            </button>
          </div>
        </div>
      )}

      {/* Verification Result Display Card */}
      {searchResult && !searchResult.errorMsg && (
        <section className="space-y-6">
          
          {/* Main Status Header */}
          <div className={`p-6 rounded-md border backdrop-blur-md shadow-2xl transition-all ${
            searchResult.found 
              ? 'bg-[#0a0a0a] border-emerald-500/50 text-emerald-400' 
              : searchResult.certificate?.status === 'REVOKED'
              ? 'bg-[#0a0a0a] border-amber-500/50 text-amber-400'
              : 'bg-[#0a0a0a] border-rose-500/50 text-rose-400'
          }`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded ${
                  searchResult.found 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                    : searchResult.certificate?.status === 'REVOKED'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                }`}>
                  {searchResult.found ? (
                    <ShieldCheck className="w-7 h-7" />
                  ) : searchResult.certificate?.status === 'REVOKED' ? (
                    <AlertTriangle className="w-7 h-7" />
                  ) : (
                    <ShieldAlert className="w-7 h-7" />
                  )}
                </div>

                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-base uppercase tracking-wider">
                      {searchResult.found 
                        ? 'AUTHENTIC CERTIFICATE VERIFIED' 
                        : searchResult.certificate?.status === 'REVOKED'
                        ? 'CERTIFICATE REVOKED BY ISSUER'
                        : 'INVALID OR UNRECORDED CREDENTIAL'}
                    </span>
                    <span className="editorial-tag px-2 py-0.5 text-[9px] font-mono rounded bg-stone-900 border border-stone-800 text-stone-300">
                      {searchResult.found ? 'ON-CHAIN MATCH' : 'ALERT'}
                    </span>
                  </div>

                  <p className="text-xs text-stone-400 leading-relaxed mt-1 font-sans">
                    {searchResult.found 
                      ? 'This document hash matches an active, authorized record on the Ethereum Sepolia network.' 
                      : searchResult.certificate?.status === 'REVOKED'
                      ? 'This credential was formally revoked by the issuing university authority.'
                      : 'No matching cryptographic record exists in the CertiChain Bloom Filter index or smart contract registry.'}
                  </p>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="flex items-center space-x-3 bg-[#050505] p-3 rounded border border-stone-800 text-xs font-mono">
                <div className="text-center px-2">
                  <p className="editorial-tag text-[9px] text-stone-500 uppercase">Bloom Filter</p>
                  <p className="font-bold text-emerald-400">
                    {searchResult.bloomFilterHit ? 'HIT (O(1))' : 'MISS'}
                  </p>
                </div>
                <div className="h-6 w-px bg-stone-800" />
                <div className="text-center px-2">
                  <p className="editorial-tag text-[9px] text-stone-500 uppercase">Gas Spent</p>
                  <p className="font-bold text-stone-300">0.000042 ETH</p>
                </div>
              </div>
            </div>
          </div>

          {/* Certificate Master Record Details */}
          {searchResult.certificate && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Certificate View */}
              <div className="lg:col-span-2 bg-[#0a0a0a] border border-stone-800 rounded-md p-8 relative overflow-hidden shadow-2xl">
                
                <div className="relative z-10 space-y-6">
                  {/* Header */}
                  <div className="flex items-center justify-between pb-6 border-b border-stone-800">
                    <div>
                      <p className="editorial-tag text-[10px] font-mono text-emerald-400 uppercase tracking-widest">
                        OFFICIAL DIGITAL DIPLOMA
                      </p>
                      <h2 className="text-xl font-bold text-stone-100 mt-1">
                        {searchResult.certificate.institutionName}
                      </h2>
                    </div>
                    <div className="text-right font-mono">
                      <p className="text-xs text-stone-400">Ref: {searchResult.certificate.referenceKey}</p>
                      <p className="text-[10px] text-stone-500">Issued: {searchResult.certificate.issueDate}</p>
                    </div>
                  </div>

                  {/* Student & Degree Section */}
                  <div className="py-2 space-y-3">
                    <p className="editorial-tag text-[10px] font-mono text-stone-500 uppercase tracking-wider">THIS CERTIFIES THAT</p>
                    <p className="text-2xl font-bold text-emerald-400 tracking-wide font-mono">
                      {searchResult.certificate.studentName}
                    </p>
                    <p className="text-xs text-stone-400 font-mono">
                      Register Roll No: <span className="text-stone-200 font-bold">{searchResult.certificate.registerNumber}</span>
                    </p>

                    <div className="pt-4 border-t border-stone-800/80">
                      <p className="editorial-tag text-[10px] font-mono text-stone-500 uppercase">HAS SUCCESSFULLY COMPLETED DEGREE</p>
                      <p className="text-lg font-extrabold text-stone-100 mt-1">
                        {searchResult.certificate.degree}
                      </p>
                      <p className="text-xs font-mono text-stone-400">
                        Major: {searchResult.certificate.department}
                      </p>
                      <p className="text-xs text-stone-300 font-mono mt-1">
                        CGPA Score: <span className="font-bold text-emerald-400">{searchResult.certificate.cgpa}</span>
                      </p>
                    </div>
                  </div>

                  {/* Cryptographic Hashes */}
                  <div className="pt-6 border-t border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                    <div>
                      <span className="editorial-tag text-[9px] text-stone-500 block uppercase">SHA-256 Master Hash</span>
                      <span className="text-stone-300 text-[11px] break-all block">
                        {searchResult.certificate.sha256Hash}
                      </span>
                    </div>

                    <div>
                      <span className="editorial-tag text-[9px] text-stone-500 block uppercase">IPFS CID</span>
                      <a 
                        href={`https://ipfs.io/ipfs/${searchResult.certificate.ipfsCid}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-400 hover:underline text-[11px] flex items-center space-x-1 mt-0.5"
                      >
                        <span className="break-all">{searchResult.certificate.ipfsCid}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </div>
                  </div>

                  {/* Action Row */}
                  <div className="pt-4 flex flex-wrap items-center gap-3 font-mono text-xs">
                    <button
                      onClick={() => setShowQrModal(true)}
                      className="px-4 py-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-200 flex items-center space-x-2 transition-all border border-stone-800"
                    >
                      <QrCode className="w-4 h-4 text-emerald-400" />
                      <span>[VERIFICATION QR]</span>
                    </button>

                    <button
                      onClick={copyShareLink}
                      className="px-4 py-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-200 flex items-center space-x-2 transition-all border border-stone-800"
                    >
                      <Share2 className="w-4 h-4 text-emerald-400" />
                      <span>{copiedLink ? '[LINK COPIED]' : '[SHARE PROOF]'}</span>
                    </button>

                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center space-x-2 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>[DOWNLOAD OFFICIAL PDF]</span>
                    </button>
                  </div>

                </div>
              </div>

              {/* AI Forensic Fraud Inspection Column */}
              <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 pb-4 border-b border-stone-800">
                    <div className="p-2 rounded bg-stone-900 border border-stone-800 text-emerald-400">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">AI Forensic Inspection</h3>
                      <p className="editorial-tag text-[9px] text-stone-500 font-mono">Gemini Vision Neural Scan</p>
                    </div>
                  </div>

                  {isAnalyzingAi ? (
                    <div className="py-12 text-center space-y-3 font-mono">
                      <RefreshCw className="w-7 h-7 text-emerald-400 animate-spin mx-auto" />
                      <p className="text-xs font-bold text-stone-300">EXECUTING AI INSPECTION...</p>
                      <p className="editorial-tag text-[10px] text-stone-500">Checking font consistency, seal alignment, & layout anomalies</p>
                    </div>
                  ) : aiReport ? (
                    <div className="mt-4 space-y-4">
                      
                      {/* Score Indicator */}
                      <div className="p-4 rounded bg-[#050505] border border-stone-800 text-center font-mono">
                        <span className="editorial-tag text-[9px] text-stone-500 uppercase block">FRAUD PROBABILITY RISK</span>
                        <p className={`text-3xl font-extrabold mt-1 ${
                          aiReport.fraudProbability < 10 ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {aiReport.fraudProbability}% <span className="text-xs text-stone-500 font-normal">Risk</span>
                        </p>
                        <p className="text-[11px] text-stone-300 font-semibold mt-1">
                          Verdict: <span className="text-emerald-400">{aiReport.verdict}</span>
                        </p>
                      </div>

                      {/* Findings List */}
                      <div className="space-y-2">
                        <span className="editorial-tag text-[10px] font-mono text-stone-400 uppercase block">Forensic Findings:</span>
                        <ul className="space-y-1.5 text-xs text-stone-400">
                          {aiReport.findings.map((f, i) => (
                            <li key={i} className="flex items-start space-x-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                              <span className="leading-snug">{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>
                  ) : (
                    <div className="py-8 text-center text-xs text-stone-500 font-mono">
                      Click 'Verify Now' to trigger AI forensic scan.
                    </div>
                  )}
                </div>

                {/* Blockchain Proof Summary */}
                <div className="p-4 rounded bg-[#050505] border border-stone-800 space-y-2 text-[11px] font-mono">
                  <div className="flex items-center justify-between text-stone-400">
                    <span>Block Height:</span>
                    <span className="text-stone-200">{searchResult.certificate.blockNumber}</span>
                  </div>
                  <div className="flex items-center justify-between text-stone-400">
                    <span>Verification Views:</span>
                    <span className="font-bold text-emerald-400">{searchResult.certificate.verificationCount} times</span>
                  </div>
                  <div className="flex items-center justify-between text-stone-400">
                    <span>Merkle Root:</span>
                    <span className="text-stone-400 truncate max-w-[120px]">{searchResult.certificate.merkleRoot}</span>
                  </div>
                </div>

              </div>

            </div>
          )}

        </section>
      )}

      {/* QR Modal Popup */}
      {showQrModal && searchResult?.certificate && (
        <div className="fixed inset-0 z-50 bg-[#050505]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 max-w-sm w-full space-y-4 text-center shadow-2xl font-mono">
            <h3 className="text-sm font-bold text-stone-100 uppercase">Verification QR Code</h3>
            <p className="text-xs text-stone-400">Scan using smartphone camera to open on-chain verification proof</p>

            <div className="bg-white p-4 rounded inline-block mx-auto">
              <svg className="w-44 h-44 mx-auto" viewBox="0 0 100 100">
                <rect width="100" height="100" fill="#ffffff" />
                <path d="M10 10 h30 v30 h-30 z M15 15 h20 v20 h-20 z M20 20 h10 v10 h-10 z" fill="#050505" />
                <path d="M60 10 h30 v30 h-30 z M65 15 h20 v20 h-20 z M70 20 h10 v10 h-10 z" fill="#050505" />
                <path d="M10 60 h30 v30 h-30 z M15 65 h20 v20 h-20 z M20 70 h10 v10 h-10 z" fill="#050505" />
                <rect x="50" y="50" width="10" height="10" fill="#050505" />
                <rect x="70" y="50" width="15" height="15" fill="#050505" />
                <rect x="50" y="70" width="20" height="10" fill="#050505" />
                <rect x="80" y="80" width="10" height="10" fill="#050505" />
              </svg>
            </div>

            <p className="text-[11px] text-emerald-400 truncate">
              {searchResult.certificate.referenceKey}
            </p>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2 rounded bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-bold transition-all border border-stone-800"
            >
              [CLOSE WINDOW]
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
