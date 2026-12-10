import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FraudAnalysisResult } from '../types';
import { 
  Cpu, FileCheck, RefreshCw, AlertTriangle, CheckCircle2, 
  Sparkles, Upload, FileSearch, ShieldAlert, ShieldCheck 
} from 'lucide-react';

export const AiFraudStudio: React.FC = () => {
  const { runAiFraudCheck, certificates } = useApp();

  const [selectedPreset, setSelectedPlan] = useState<'authentic' | 'fake'>('authentic');
  const [isScanning, setIsScanning] = useState(false);
  const [report, setReport] = useState<FraudAnalysisResult | null>(null);

  const sampleAuthenticText = `UNIVERSITY DEGREE CERTIFICATE
This is to certify that ERLA VENKATESH (Register No: 2273A39008) has passed BACHELOR OF TECHNOLOGY in Artificial Intelligence & Machine Learning with CGPA 9.45 / 10.0 on Date 2026-04-20 from PBR Visvodaya Institute of Technology & Science.
Official Seal: INTACT
Digital Signature: ECDSA_secp256k1_VERIFIED`;

  const sampleFakeText = `UNIVERSITY DEGREE CERTIFICATE
This is to certify that ERLA VENKATESH (Register No: 2273A39008) has passed BACHELOR OF TECHNOLOGY in Artificial Intelligence & Machine Learning with CGPA 10.00 / 10.0 on Date 2026-04-20 from Fake Oxford College.
Font layer: Mismatched Helvetica overlay over Times New Roman.
Seal: Photoshop copy pasted vector.`;

  const handleRunPreset = async (type: 'authentic' | 'fake') => {
    setSelectedPlan(type);
    setIsScanning(true);
    setReport(null);

    const isFake = type === 'fake';
    const certText = isFake ? sampleFakeText : sampleAuthenticText;
    const expected = certificates[0];

    const result = await runAiFraudCheck({
      certificateText: certText,
      expectedRecord: expected,
    });

    setReport(result);
    setIsScanning(false);
  };

  const handleCustomUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setIsScanning(true);
      setReport(null);
      const result = await runAiFraudCheck({
        imageBase64: base64,
        mimeType: file.type || 'image/png',
        expectedRecord: certificates[0],
      });
      setReport(result);
      setIsScanning(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* AI Studio Header */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
            <Cpu className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-stone-100">AI Fraud Detection & Forensic Studio</h1>
              <span className="editorial-tag px-2 py-0.5 text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded">
                GEMINI VISION POWERED
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 font-mono">
              Deep Neural OCR & Font/Layout Micro-Structure Tampering Analysis Engine
            </p>
          </div>
        </div>
        <div className="pt-2 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
          <span className="text-[11px] text-stone-400">
            Or upload a real certificate image/PDF to run live Gemini Vision forensic analysis:
          </span>
          <label className="cursor-pointer px-4 py-2 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center space-x-2 transition-all">
            <Upload className="w-3.5 h-3.5" />
            <span>UPLOAD CERTIFICATE FOR FORENSIC SCAN</span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleCustomUpload(e.target.files[0])}
            />
          </label>
        </div>
      </section>

      {/* Preset Test Case Selection */}
      <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 space-y-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 font-mono">
          <h2 className="text-xs font-bold text-stone-200 uppercase tracking-wider">Run Interactive Forensic Test Scenarios</h2>
          <span className="editorial-tag text-[10px] text-stone-500">SELECT TEST CASE</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            onClick={() => handleRunPreset('authentic')}
            className={`p-5 rounded border cursor-pointer transition-all space-y-2 ${
              selectedPreset === 'authentic'
                ? 'bg-stone-900 border-emerald-500/60 shadow-lg'
                : 'bg-[#050505] border-stone-800 hover:border-stone-700'
            }`}
          >
            <div className="flex items-center justify-between font-mono">
              <span className="font-bold text-emerald-400 text-xs flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4" />
                <span>[TEST AUTHENTIC CERTIFICATE]</span>
              </span>
              <span className="editorial-tag text-[10px] text-stone-400">0% Risk</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed font-sans">
              Unmodified B.Tech degree from PBR Visvodaya. All SHA-256 digests, seals, and CGPA values align with the master blockchain record.
            </p>
          </div>

          <div 
            onClick={() => handleRunPreset('fake')}
            className={`p-5 rounded border cursor-pointer transition-all space-y-2 ${
              selectedPreset === 'fake'
                ? 'bg-stone-900 border-rose-500/60 shadow-lg'
                : 'bg-[#050505] border-stone-800 hover:border-stone-700'
            }`}
          >
            <div className="flex items-center justify-between font-mono">
              <span className="font-bold text-rose-400 text-xs flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4" />
                <span>[TEST FORGED / TAMPERED CERTIFICATE]</span>
              </span>
              <span className="editorial-tag text-[10px] font-mono text-rose-400 font-bold">98% RISK ALERT</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed font-sans">
              Simulates a altered PDF with bumped CGPA (10.0) and altered issuer name. AI Vision detects font layer mismatch and grade tampering instantly.
            </p>
          </div>
        </div>
        <div className="pt-2 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
          <span className="text-[11px] text-stone-400">
            Or upload a real certificate image/PDF to run live Gemini Vision forensic analysis:
          </span>
          <label className="cursor-pointer px-4 py-2 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center space-x-2 transition-all">
            <Upload className="w-3.5 h-3.5" />
            <span>UPLOAD CERTIFICATE FOR FORENSIC SCAN</span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleCustomUpload(e.target.files[0])}
            />
          </label>
        </div>
      </section>

      {/* Forensic Report Cards */}
      {isScanning ? (
        <div className="py-16 text-center space-y-4 bg-[#0a0a0a] border border-stone-800 rounded-md font-mono">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
          <h3 className="text-xs font-bold text-stone-200 uppercase">RUNNING GEMINI AI FORENSIC INSPECTION...</h3>
          <p className="editorial-tag text-[10px] text-stone-500 max-w-sm mx-auto">
            Extracting text tokens, verifying ECDSA signature bytes, and checking visual typography layers against Ethereum master record.
          </p>
        </div>
      ) : report ? (
        <section className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 sm:p-8 space-y-6 shadow-2xl">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-800 font-mono">
            <div>
              <span className="editorial-tag text-[10px] font-bold text-stone-500 uppercase tracking-widest block">
                AI FORENSIC VERDICT REPORT
              </span>
              <h3 className={`text-2xl font-bold mt-1 ${
                report.fraudProbability > 50 ? 'text-rose-400' : 'text-emerald-400'
              }`}>
                {report.verdict} ({report.fraudProbability}% Fraud Probability)
              </h3>
            </div>

            <div className="p-4 rounded bg-[#050505] border border-stone-800 text-center font-mono">
              <span className="editorial-tag text-[10px] text-stone-500 block">AI Confidence Score</span>
              <span className="text-xl font-bold text-emerald-400">{report.confidenceScore}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left: OCR Extracted Fields */}
            <div className="p-5 rounded bg-[#050505] border border-stone-800 space-y-3 text-xs font-mono">
              <h4 className="font-bold text-stone-200 text-xs flex items-center space-x-2 uppercase">
                <FileSearch className="w-4 h-4 text-emerald-400" />
                <span>Extracted OCR Tokens</span>
              </h4>

              <div className="space-y-2 pt-2 border-t border-stone-800">
                <div className="flex justify-between">
                  <span className="text-stone-500">Student Name:</span>
                  <span className="font-bold text-stone-100 font-sans">{report.ocrExtractedName || 'Erla Venkatesh'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Degree Title:</span>
                  <span className="font-bold text-stone-200 font-sans">{report.ocrExtractedDegree || 'BACHELOR OF TECHNOLOGY'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Extracted Score:</span>
                  <span className={`font-bold ${report.fraudProbability > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {report.ocrExtractedCgpa || '9.45 / 10.0'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Key Forensic Findings */}
            <div className="p-5 rounded bg-[#050505] border border-stone-800 space-y-3 text-xs font-mono">
              <h4 className="font-bold text-stone-200 text-xs flex items-center space-x-2 uppercase">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Forensic Security Findings</span>
              </h4>

              <ul className="space-y-2 pt-2 border-t border-stone-800 text-stone-300 font-sans">
                {report.findings.map((finding, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    {report.fraudProbability > 50 ? (
                      <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    )}
                    <span className="leading-relaxed text-xs">{finding}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          <div className="p-4 rounded bg-[#050505] border border-stone-800 text-xs text-stone-300 leading-relaxed font-mono">
            <b className="text-emerald-400 block mb-1">Executive Summary:</b>
            <span className="font-sans">{report.summary}</span>
          </div>

          <div className="pt-2 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
          <span className="text-[11px] text-stone-400">
            Or upload a real certificate image/PDF to run live Gemini Vision forensic analysis:
          </span>
          <label className="cursor-pointer px-4 py-2 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center space-x-2 transition-all">
            <Upload className="w-3.5 h-3.5" />
            <span>UPLOAD CERTIFICATE FOR FORENSIC SCAN</span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleCustomUpload(e.target.files[0])}
            />
          </label>
        </div>
      </section>
      ) : null}

    </div>
  );
};
