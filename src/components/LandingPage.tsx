import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Cpu,
  Network,
  GraduationCap,
  Building2,
  Briefcase,
  UserCheck,
  Globe,
  Key,
  FileCheck2,
  Sparkles,
  Lock,
  ExternalLink,
} from 'lucide-react';

interface LandingPageProps {
  onOpenAuthModal: () => void;
  onOpenAiChat: () => void;
}

type RoleSpotlightKey = 'STUDENT' | 'INSTITUTION' | 'COMPANY' | 'ADMIN' | 'PUBLIC_VERIFIER';

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAuthModal,
  onOpenAiChat,
}) => {
  const {
    currentUser,
    setActiveTab,
    setPendingVerifyQuery,
    certificates,
    institutions,
    verificationLogs,
    transactions,
    applications,
  } = useApp();

  const [quickQuery, setQuickQuery] = useState('');
  const [activeRoleTab, setActiveRoleTab] = useState<RoleSpotlightKey>('STUDENT');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [aiImgFailed, setAiImgFailed] = useState(false);
  const [ledgerImgFailed, setLedgerImgFailed] = useState(false);

  const verifiedInstitutionsCount = institutions.filter(
    (inst) => inst.status === 'VERIFIED'
  ).length;

  const activeCertificatesCount = certificates.filter(
    (cert) => cert.status === 'ACTIVE'
  ).length;

  const handleLaunchVerify = (overrideKey?: string) => {
    const targetQuery = (overrideKey ?? quickQuery).trim();
    if (targetQuery) {
      setPendingVerifyQuery(targetQuery);
    }
    setActiveTab('verify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCurrentRolePortal = () => {
    if (currentUser?.role === 'STUDENT') handleNavigateSection('student');
    else if (currentUser?.role === 'INSTITUTION') handleNavigateSection('institution');
    else if (currentUser?.role === 'COMPANY') handleNavigateSection('employer');
    else if (currentUser?.role === 'ADMIN') handleNavigateSection('admin');
    else handleNavigateSection('verify');
  };

  const lifecycleSteps = [
    {
      index: '01.',
      title: 'Institutional Issuance & Hashing',
      meta: 'SHA-256 · Merkle Root',
      description:
        'Accredited universities approve enrolled students and issue single degrees or bulk CSV batches. Every record generates a deterministic SHA-256 cryptographic digest and Merkle root.',
    },
    {
      index: '02.',
      title: 'IPFS Pinning & Sepolia Anchoring',
      meta: 'Ethereum Sepolia · Content ID',
      description:
        'Digital diploma payloads receive decentralized IPFS Content Identifiers (CIDs) and immutable issuance timestamps inside the Solidity CertificateRegistry contract.',
    },
    {
      index: '03.',
      title: 'Bloom Filter O(1) Verification',
      meta: 'Constant-Time Index · QR & Hash',
      description:
        'Employers, admissions teams, and public verifiers authenticate credentials instantly using Reference Keys, Roll Numbers, SHA-256 hashes, shareable URLs, or QR scans.',
    },
    {
      index: '04.',
      title: 'Gemini Vision Forensic Audit',
      meta: 'Neural OCR · Tamper Detection',
      description:
        'Uploaded PDFs and scanned certificates are analyzed for font overlays, altered CGPA grades, mismatched issuers, and forged vector seals against master on-chain records.',
    },
  ];

  const roleDetails: Record<
    RoleSpotlightKey,
    {
      label: string;
      headline: string;
      summary: string;
      capabilities: string[];
      metricLabel: string;
      metricValue: string;
      targetTab: string;
      icon: React.ComponentType<{ className?: string }>;
    }
  > = {
    STUDENT: {
      label: 'Students',
      headline: 'Portable Digital Credential Wallet & Verified Job Applications',
      summary:
        'Graduates maintain permanent cryptographic proof of their degrees, inspect SHA-256 hashes and IPFS links, share verification QR codes, and submit verified job applications directly to employers.',
      capabilities: [
        'View university-issued degrees, CGPA scores, and on-chain block heights',
        'Generate instant verification links and scannable QR proof cards',
        'Apply to registered companies with pre-linked cryptographic Reference Keys',
        'Track university enrollment approval status in real time',
      ],
      metricLabel: 'Anchored Student Records',
      metricValue: `${activeCertificatesCount} Active`,
      targetTab: 'student',
      icon: GraduationCap,
    },
    INSTITUTION: {
      label: 'Universities',
      headline: 'Single & Bulk CSV Credential Minting with Peer Governance',
      summary:
        'Accredited universities and certification bodies approve registered student profiles, mint tamper-proof diplomas on Ethereum Sepolia, revoke compromised credentials, and vote on new issuer admissions.',
      capabilities: [
        'Approve or reject pending student registrations under your institution',
        'Mint individual credentials or batch-issue entire graduating cohorts via CSV',
        'Revoke compromised certificates with permanent on-chain audit reasons',
        'Cast democratic peer votes to onboard newly applying institutions',
      ],
      metricLabel: 'Accredited Issuers',
      metricValue: `${verifiedInstitutionsCount} Verified`,
      targetTab: 'institution',
      icon: Building2,
    },
    COMPANY: {
      label: 'Employers',
      headline: 'Automated Candidate Screening & One-Click Forensic Verification',
      summary:
        'Enterprise HR and recruiting teams receive verified job applications directly from graduates, execute instant on-chain hash checks, and run Gemini Vision fraud audits before extending offers.',
      capabilities: [
        'Review incoming candidate applications tied to authentic Reference Keys',
        'Verify academic credentials against the Ethereum Sepolia smart contract',
        'Trigger automated Gemini AI forensic risk scoring per applicant',
        'Eliminate manual registrar phone calls and paper transcript delays',
      ],
      metricLabel: 'Candidate Submissions',
      metricValue: `${applications.length} Applications`,
      targetTab: 'employer',
      icon: Briefcase,
    },
    ADMIN: {
      label: 'Governance Admin',
      headline: 'Network Quorum Oversight, Approvals & Immutable Audit Trail',
      summary:
        'Global administrators supervise network integrity by reviewing institution accreditation queues, authorizing corporate verifiers, monitoring fraud analytics, and inspecting live Firestore collections.',
      capabilities: [
        'Approve or reject pending enterprise verifier and university accounts',
        'Monitor monthly issuance volume, verification throughput, and blocked forgeries',
        'Search immutable platform-wide authentication and issuance audit logs',
        'Access exclusive Realtime Firestore Inspector and Architecture Blueprint tools',
      ],
      metricLabel: 'Total Institutions Tracked',
      metricValue: `${institutions.length} Registered`,
      targetTab: 'admin',
      icon: UserCheck,
    },
    PUBLIC_VERIFIER: {
      label: 'Public Verifiers',
      headline: 'Frictionless Third-Party Verification Without Account Barriers',
      summary:
        'Any third party can verify a credential via Reference Key, Roll Number, SHA-256 hash, or uploaded PDF/image scan with built-in guest rate-limit protection and printable official proof summaries.',
      capabilities: [
        'Instant Bloom Filter O(1) lookup by Reference Key, Hash, or Register Number',
        'Drag-and-drop PDF or image upload for automated Gemini Vision OCR checks',
        'Download official verification proof or share direct URL parameters',
        'Guest policy: 1 check per 7 days (unlimited checks for registered accounts)',
      ],
      metricLabel: 'Logged Verifications',
      metricValue: `${verificationLogs.length} Checks`,
      targetTab: 'verify',
      icon: Globe,
    },
  };

  const activeRole = roleDetails[activeRoleTab];
  const ActiveRoleIcon = activeRole.icon;

  const isCurrentRoleSelected = currentUser?.role === activeRoleTab;

  const handleRoleAction = () => {
    if (activeRoleTab === 'PUBLIC_VERIFIER') {
      handleNavigateSection('verify');
      return;
    }
    if (isCurrentRoleSelected) {
      handleNavigateSection(activeRole.targetTab);
      return;
    }
    onOpenAuthModal();
  };

  const sampleCredentials = [
    { label: 'Erla Venkatesh · B.Tech AI & ML', key: 'REF1774170856412' },
    { label: 'Yendluru Pavan · B.Tech AI & ML', key: 'REF1773216529742' },
    { label: 'Alex Morgan · MIT Computer Science', key: 'REF1699881120019' },
  ];

  const techArchitecture = [
    {
      layer: 'Smart Contract Layer',
      spec: 'Solidity ^0.8.20 · Ethereum Sepolia',
      detail: 'CertificateRegistry, InstitutionRegistry, Verification, and RoleAccessControl contracts.',
    },
    {
      layer: 'Decentralized Storage',
      spec: 'IPFS Content Addressing · SHA-256',
      detail: 'Immutable CID anchoring eliminates on-chain file bloat while guaranteeing payload integrity.',
    },
    {
      layer: 'Lookup Acceleration',
      spec: 'Bloom Filter O(1) · Merkle Root',
      detail: '2048-bit probabilistic index with 4 hash functions filters invalid queries in constant time.',
    },
    {
      layer: 'Forensic Intelligence',
      spec: 'Gemini Vision OCR · Fraud Risk Scoring',
      detail: 'Detects typography mismatches, altered grades, and forged vector seals against ledger state.',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-20 pb-12 font-sans">
      {/* SECTION 1: EDITORIAL HERO SPLIT + LIVE REGISTRY METRICS */}
      <section aria-labelledby="landing-hero-heading" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-7 bg-[#0a0a0a] border border-stone-800 rounded-md p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-400">
                <span className="text-emerald-400 font-semibold">Ethereum Sepolia</span>
                <span aria-hidden="true">·</span>
                <span>IPFS Content Storage</span>
                <span aria-hidden="true">·</span>
                <span>Gemini Vision AI</span>
              </div>

              <h1
                id="landing-hero-heading"
                className="text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold tracking-tight text-stone-100 leading-[1.08] [text-wrap:balance]"
              >
                Cryptographic Credential Verification Built for Academic and Enterprise Trust
              </h1>

              <p className="text-stone-400 text-base leading-relaxed max-w-2xl">
                CertiChain anchors academic degrees, transcripts, and professional certifications
                to Ethereum Sepolia smart contracts and IPFS. Universities issue tamper-proof
                records, students carry a verifiable digital wallet, and employers validate
                authenticity in milliseconds with Bloom Filter O(1) indexing and Gemini Vision
                fraud forensics.
              </p>
            </div>

            <div className="space-y-5 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  id="landing-cta-verify"
                  onClick={() => handleNavigateSection('verify')}
                  className="px-6 py-3 rounded-md bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs tracking-wide transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <span>Verify a Credential</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="landing-cta-auth"
                  onClick={onOpenAuthModal}
                  className="px-5 py-3 rounded-md bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-800 hover:border-stone-700 font-mono font-semibold text-xs tracking-wide transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-400"
                >
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {currentUser
                      ? `Signed In: ${currentUser.name.split(' ')[0]} (${currentUser.role})`
                      : 'Sign In / Switch Role'}
                  </span>
                </button>
              </div>

              {/* Clean section jump links */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-stone-800/80 text-xs font-mono text-stone-400">
                <a
                  href="#how-it-works"
                  className="hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  How It Works
                </a>
                <a
                  href="#platform-modules"
                  className="hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Platform Modules
                </a>
                <a
                  href="#ecosystem-roles"
                  className="hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Role Portals
                </a>
                <a
                  href="#quick-verify"
                  className="hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Instant Lookup
                </a>
              </div>
            </div>
          </div>

          {/* Right Dominant Visual Anchor */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-md bg-[#0a0a0a] border border-stone-800 min-h-[280px] lg:min-h-0 flex flex-col">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_certichain_vault_1795892894810.jpg"
                alt="Smoked obsidian cryptographic blocks and precision anodized slabs representing immutable blockchain-anchored digital credentials"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full lg:h-full object-cover flex-1"
              />
            ) : (
              <div className="flex-1 w-full bg-gradient-to-br from-stone-900 via-[#0a0a0a] to-emerald-950/30 flex flex-col items-center justify-center p-8 text-center">
                <ShieldCheck className="w-12 h-12 text-emerald-400 mb-3" />
                <p className="font-mono text-xs text-stone-300">
                  CertiChain Cryptographic Registry
                </p>
              </div>
            )}

            {/* Measured Scrim Overlay Caption */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 pt-16">
              <div className="flex items-center justify-between gap-4 border-t border-stone-700/70 pt-3">
                <div>
                  <p className="text-xs font-mono text-emerald-400">
                    On-Chain Master Registry
                  </p>
                  <p className="text-xs text-stone-300 mt-0.5">
                    SHA-256 Digest · IPFS CID · ECDSA Signature Proof
                  </p>
                </div>
                <button
                  onClick={() => handleNavigateSection('blockchain')}
                  className="text-xs font-mono text-stone-200 hover:text-emerald-400 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Ledger</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Live Registry Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-[#0a0a0a] border border-stone-800 rounded-md divide-y lg:divide-y-0 lg:divide-x divide-stone-800">
          <div className="p-6">
            <p className="text-xs font-mono text-stone-400">Anchored Credentials</p>
            <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-stone-100 mt-1">
              {certificates.length}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              {activeCertificatesCount} active records on Sepolia
            </p>
          </div>

          <div className="p-6">
            <p className="text-xs font-mono text-stone-400">Network Institutions</p>
            <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
              {institutions.length}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              {verifiedInstitutionsCount} quorum-verified issuers
            </p>
          </div>

          <div className="p-6">
            <p className="text-xs font-mono text-stone-400">Logged Verifications</p>
            <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-stone-100 mt-1">
              {verificationLogs.length}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Constant-time O(1) Bloom Filter checks
            </p>
          </div>

          <div className="p-6">
            <p className="text-xs font-mono text-stone-400">On-Chain Transactions</p>
            <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-stone-100 mt-1">
              {transactions.length}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Immutable issuance &amp; governance events
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW CERTICHAIN WORKS (4-STEP LIFECYCLE) */}
      <section id="how-it-works" aria-labelledby="how-it-works-heading" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-800">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono text-emerald-400">Verification Architecture</p>
            <h2
              id="how-it-works-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100 [text-wrap:balance]"
            >
              Four cryptographic stages from university issuance to instant public proof
            </h2>
          </div>
          <p className="text-sm text-stone-400 max-w-md">
            Every credential passes through deterministic hashing, decentralized pinning,
            smart contract recording, and AI visual inspection.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {lifecycleSteps.map((step) => (
            <article
              key={step.index}
              className="bg-[#0a0a0a] border border-stone-800 rounded-md p-6 flex flex-col justify-between gap-4 hover:border-stone-700 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-lg font-bold tabular-nums text-emerald-400">
                    {step.index}
                  </span>
                  <span className="text-xs font-mono text-stone-500">{step.meta}</span>
                </div>
                <h3 className="text-base font-bold text-stone-100 leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 3: CORE PLATFORM MODULES (ASYMMETRIC BENTO GRID) */}
      <section id="platform-modules" aria-labelledby="modules-heading" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-800">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono text-emerald-400">Platform Capabilities</p>
            <h2
              id="modules-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100 [text-wrap:balance]"
            >
              Every verification, governance, and forensic tool in one unified workspace
            </h2>
          </div>
          <button
            onClick={() => handleNavigateSection('verify')}
            className="text-xs font-mono text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>Open Public Verify Desk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Module 1: Public Verification Engine (col-span-7) */}
          <div className="lg:col-span-7 bg-[#0a0a0a] border border-stone-800 rounded-md p-8 flex flex-col justify-between gap-8 hover:border-stone-700 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-stone-400">
                <span className="text-emerald-400">01. Public Verify</span>
                <span aria-hidden="true">·</span>
                <span>O(1) Bloom Filter Lookup</span>
                <span aria-hidden="true">·</span>
                <span>PDF &amp; Image Upload</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-stone-100">
                Universal Public Credential Verification Portal
              </h3>

              <p className="text-sm sm:text-base text-stone-400 leading-relaxed max-w-2xl">
                Search any issued degree or diploma using its Reference Key, SHA-256 master hash,
                IPFS CID, or student Register Number. Drag and drop PDFs or scanned certificates
                to run automated OCR matching, view QR verification codes, copy direct proof URLs,
                and print official records.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-stone-800/80 text-xs font-mono">
                <div>
                  <p className="text-stone-500">Lookup Complexity</p>
                  <p className="text-stone-200 font-semibold mt-1">O(1) Bloom Filter</p>
                </div>
                <div>
                  <p className="text-stone-500">Supported Formats</p>
                  <p className="text-stone-200 font-semibold mt-1">Ref Key · Hash · PDF</p>
                </div>
                <div>
                  <p className="text-stone-500">Guest Rate Limit</p>
                  <p className="text-stone-200 font-semibold mt-1">1 Check / 7 Days</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleNavigateSection('verify')}
                className="px-5 py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Launch Public Verify</span>
              </button>
            </div>
          </div>

          {/* Module 2: AI Fraud Detection Studio (col-span-5 with bespoke image) */}
          <div className="lg:col-span-5 bg-[#0a0a0a] border border-stone-800 rounded-md overflow-hidden flex flex-col justify-between hover:border-stone-700 transition-colors">
            <div className="relative aspect-[4/3] w-full bg-stone-950 overflow-hidden border-b border-stone-800">
              {!aiImgFailed ? (
                <img
                  src="/src/assets/images/feature_ai_forensics_1795892895260.jpg"
                  alt="Precision optical inspection lens scanning micro-engraved certificate security lines"
                  referrerPolicy="no-referrer"
                  onError={() => setAiImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-stone-900 to-[#050505] p-6">
                  <Cpu className="w-10 h-10 text-emerald-400 mb-2" />
                  <span className="font-mono text-xs text-stone-400">Gemini Vision Forensics</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
            </div>

            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-mono text-stone-400">
                  <span className="text-emerald-400">02. AI Fraud Studio</span>
                  <span aria-hidden="true">·</span>
                  <span>Gemini Vision OCR</span>
                </div>
                <h3 className="text-xl font-bold text-stone-100">
                  Forensic Forgery Detection Lab
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Test authentic and tampered diplomas side by side. Detects altered CGPA scores,
                  unauthorized university names, font-layer overlays, ECDSA mismatches, and pasted
                  vector seals.
                </p>
              </div>

              <button
                onClick={() => handleNavigateSection('ai-studio')}
                className="px-4 py-2.5 rounded-md bg-stone-900 hover:bg-stone-800 text-stone-100 border border-stone-800 hover:border-stone-700 font-mono font-semibold text-xs transition-colors inline-flex items-center justify-between w-full whitespace-nowrap"
              >
                <span>Open AI Fraud Studio</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>
            </div>
          </div>

          {/* Module 3: Solidity Contracts & Live Ledger (col-span-5 with bespoke image) */}
          <div className="lg:col-span-5 bg-[#0a0a0a] border border-stone-800 rounded-md overflow-hidden flex flex-col justify-between hover:border-stone-700 transition-colors">
            <div className="relative aspect-[4/3] w-full bg-stone-950 overflow-hidden border-b border-stone-800">
              {!ledgerImgFailed ? (
                <img
                  src="/src/assets/images/feature_decentralized_ledger_1795892898365.jpg"
                  alt="Interlocking matte obsidian geometric cubes connected by fine emerald light channels symbolizing decentralized blockchain nodes"
                  referrerPolicy="no-referrer"
                  onError={() => setLedgerImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-stone-900 to-[#050505] p-6">
                  <Network className="w-10 h-10 text-emerald-400 mb-2" />
                  <span className="font-mono text-xs text-stone-400">Solidity Smart Contracts</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
            </div>

            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-mono text-stone-400">
                  <span className="text-emerald-400">03. Smart Contracts</span>
                  <span aria-hidden="true">·</span>
                  <span>Solidity ^0.8.20</span>
                </div>
                <h3 className="text-xl font-bold text-stone-100">
                  Solidity Blueprints &amp; Live Transaction Explorer
                </h3>
                <p className="text-sm text-stone-400 leading-relaxed">
                  Inspect open-source Solidity code for CertificateRegistry, InstitutionRegistry,
                  Verification, and RoleAccessControl alongside live Sepolia block records and
                  cryptographic transaction hashes.
                </p>
              </div>

              <button
                onClick={() => handleNavigateSection('blockchain')}
                className="px-4 py-2.5 rounded-md bg-stone-900 hover:bg-stone-800 text-stone-100 border border-stone-800 hover:border-stone-700 font-mono font-semibold text-xs transition-colors inline-flex items-center justify-between w-full whitespace-nowrap"
              >
                <span>Inspect Contracts &amp; Ledger</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>
            </div>
          </div>

          {/* Module 4: Multi-Role Governance & Realtime AI Assistant (col-span-7) */}
          <div className="lg:col-span-7 bg-[#0a0a0a] border border-stone-800 rounded-md p-8 flex flex-col justify-between gap-8 hover:border-stone-700 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-stone-400">
                <span className="text-emerald-400">04. Governance &amp; Assistance</span>
                <span aria-hidden="true">·</span>
                <span>Realtime Firestore Sync</span>
                <span aria-hidden="true">·</span>
                <span>Multi-Role RBAC</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-stone-100">
                Democratic Institution Onboarding &amp; Realtime AI Guidance
              </h3>

              <p className="text-sm sm:text-base text-stone-400 leading-relaxed max-w-2xl">
                No single issuer controls the registry unilaterally. New universities join through
                peer institution voting and Global Admin authorization, students require registrar
                approval before minting, and employers undergo verification before accessing
                candidate pipelines. Every state change syncs live across sessions, supported by
                the built-in CertiChain AI Assistant.
              </p>

              {/* Technical stack summary rows inside the card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-800/80">
                {techArchitecture.map((item) => (
                  <div key={item.layer} className="space-y-1">
                    <p className="text-xs font-mono text-emerald-400">{item.layer}</p>
                    <p className="text-xs font-mono font-semibold text-stone-200">{item.spec}</p>
                    <p className="text-xs text-stone-400 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={navigateToCurrentRolePortal}
                className="px-5 py-2.5 rounded-md bg-stone-900 hover:bg-stone-800 text-stone-100 border border-stone-800 hover:border-stone-700 font-mono font-semibold text-xs transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Open Active Role Portal</span>
              </button>

              <button
                onClick={onOpenAiChat}
                className="px-5 py-2.5 rounded-md bg-stone-900 hover:bg-stone-800 text-stone-100 border border-stone-800 hover:border-stone-700 font-mono font-semibold text-xs transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Ask AI Assistant</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: MULTI-ROLE ECOSYSTEM PORTALS */}
      <section id="ecosystem-roles" aria-labelledby="roles-heading" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-800">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono text-emerald-400">Role-Based Portals</p>
            <h2
              id="roles-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100 [text-wrap:balance]"
            >
              Dedicated workspaces for every participant in the credential lifecycle
            </h2>
          </div>
          <p className="text-xs font-mono text-stone-400">
            Current session:{' '}
            <span className="text-stone-100 font-semibold">
              {currentUser ? `${currentUser.name} (${currentUser.role})` : 'Guest'}
            </span>
          </p>
        </div>

        {/* Interactive Role Selector Bar */}
        <div
          role="tablist"
          aria-label="CertiChain user roles"
          className="flex items-center gap-1.5 p-1.5 bg-[#0a0a0a] border border-stone-800 rounded-md overflow-x-auto"
        >
          {(Object.keys(roleDetails) as RoleSpotlightKey[]).map((roleKey) => {
            const roleItem = roleDetails[roleKey];
            const isSelected = activeRoleTab === roleKey;
            return (
              <button
                key={roleKey}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveRoleTab(roleKey)}
                className={`px-4 py-2 rounded text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-stone-800 text-emerald-400 font-bold'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
                }`}
              >
                {roleItem.label}
              </button>
            );
          })}
        </div>

        {/* Selected Role Editorial Specification Panel */}
        <div className="bg-[#0a0a0a] border border-stone-800 rounded-md p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400 shrink-0">
                <ActiveRoleIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-mono text-emerald-400">
                  {activeRole.label} Workspace
                </p>
                <p className="text-xs font-mono text-stone-500">
                  {activeRole.metricLabel}:{' '}
                  <span className="text-stone-300 tabular-nums">{activeRole.metricValue}</span>
                </p>
              </div>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-stone-100 leading-snug">
              {activeRole.headline}
            </h3>

            <p className="text-sm sm:text-base text-stone-400 leading-relaxed">
              {activeRole.summary}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={handleRoleAction}
                className="px-5 py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>
                  {activeRoleTab === 'PUBLIC_VERIFIER'
                    ? 'Open Public Verify'
                    : isCurrentRoleSelected
                    ? `Open ${activeRole.label} Portal`
                    : `Sign In as ${activeRole.label}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {!isCurrentRoleSelected && activeRoleTab !== 'PUBLIC_VERIFIER' && (
                <span className="text-xs font-mono text-stone-500">
                  Switch or register account via the Auth portal
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-stone-800 lg:pl-8 space-y-4">
            <p className="text-xs font-mono text-stone-400 uppercase tracking-wider">
              Key Capabilities
            </p>
            <ul className="space-y-3.5">
              {activeRole.capabilities.map((cap, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-stone-300">
                  <span className="font-mono text-xs text-emerald-400 tabular-nums mt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{cap}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 5: INSTANT VERIFICATION LAUNCHPAD & SITE DIRECTORY */}
      <section
        id="quick-verify"
        aria-labelledby="quick-verify-heading"
        className="bg-[#0a0a0a] border border-stone-800 rounded-md p-8 sm:p-10 space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Quick Lookup Form */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-mono text-emerald-400">Instant Lookup</p>
              <h2
                id="quick-verify-heading"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100 [text-wrap:balance]"
              >
                Verify a credential directly from this page
              </h2>
              <p className="text-sm text-stone-400 leading-relaxed max-w-xl">
                Enter any CertiChain Reference Key, SHA-256 hash, or university Register Number to
                open the Public Verify portal with live cryptographic and AI forensic results.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLaunchVerify();
              }}
              className="space-y-3"
            >
              <div className="relative flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                  <input
                    type="text"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="Enter Reference Key (e.g. REF1774170856412), SHA-256 Hash, or Roll No..."
                    aria-label="Certificate Reference Key, SHA-256 Hash, or Roll Number"
                    className="w-full pl-10 pr-4 py-3 bg-[#050505] border border-stone-800 rounded-md text-stone-100 placeholder-stone-500 text-xs sm:text-sm font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-md bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Verify Now</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-mono">
                <span className="text-stone-500">Sample keys:</span>
                {sampleCredentials.map((sample) => (
                  <button
                    key={sample.key}
                    type="button"
                    onClick={() => handleLaunchVerify(sample.key)}
                    className="text-stone-300 hover:text-emerald-400 underline underline-offset-4 decoration-stone-700 hover:decoration-emerald-400 transition-colors whitespace-nowrap"
                  >
                    {sample.label} ({sample.key})
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* Direct Site Sections Directory */}
          <div className="lg:col-span-5 lg:border-l lg:border-stone-800 lg:pl-8 space-y-4">
            <p className="text-xs font-mono text-stone-400 uppercase tracking-wider">
              Direct Platform Navigation
            </p>
            <div className="divide-y divide-stone-800/80 text-sm">
              <button
                onClick={() => handleNavigateSection('verify')}
                className="w-full py-3 flex items-center justify-between text-left text-stone-200 hover:text-emerald-400 transition-colors group"
              >
                <div>
                  <p className="font-semibold">Public Verify Portal</p>
                  <p className="text-xs text-stone-500">Key lookup, QR sharing &amp; PDF upload</p>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 shrink-0" />
              </button>

              <button
                onClick={navigateToCurrentRolePortal}
                className="w-full py-3 flex items-center justify-between text-left text-stone-200 hover:text-emerald-400 transition-colors group"
              >
                <div>
                  <p className="font-semibold">
                    {currentUser?.role === 'STUDENT' && 'Student Credential Wallet'}
                    {currentUser?.role === 'INSTITUTION' && 'University Issuance Portal'}
                    {currentUser?.role === 'COMPANY' && 'Employer Verification Desk'}
                    {currentUser?.role === 'ADMIN' && 'Global Governance Admin'}
                    {(!currentUser || currentUser.role === 'PUBLIC_VERIFIER') && 'Role Workspace Portal'}
                  </p>
                  <p className="text-xs text-stone-500">Manage credentials, approvals &amp; applications</p>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 shrink-0" />
              </button>

              <button
                onClick={() => handleNavigateSection('blockchain')}
                className="w-full py-3 flex items-center justify-between text-left text-stone-200 hover:text-emerald-400 transition-colors group"
              >
                <div>
                  <p className="font-semibold">Solidity Contracts &amp; Ledger</p>
                  <p className="text-xs text-stone-500">Smart contract source &amp; Sepolia logs</p>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 shrink-0" />
              </button>

              <button
                onClick={() => handleNavigateSection('ai-studio')}
                className="w-full py-3 flex items-center justify-between text-left text-stone-200 hover:text-emerald-400 transition-colors group"
              >
                <div>
                  <p className="font-semibold">AI Fraud Detection Studio</p>
                  <p className="text-xs text-stone-500">Gemini Vision OCR &amp; tampering scenarios</p>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-emerald-400 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
