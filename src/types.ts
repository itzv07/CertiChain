export type UserRole = 'STUDENT' | 'INSTITUTION' | 'COMPANY' | 'PUBLIC_VERIFIER' | 'ADMIN';

export type AccountStatus = 
  | 'PENDING_INSTITUTE_APPROVAL' 
  | 'PENDING_NETWORK_APPROVAL' 
  | 'PENDING_ADMIN_APPROVAL' 
  | 'APPROVED' 
  | 'REJECTED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  walletAddress: string;
  
  // Student specific details
  institutionId?: string;
  institutionName?: string;
  registerNumber?: string;
  degree?: string;
  department?: string;
  cgpa?: string;
  yearOfPassing?: string;
  
  // Company / Verifier specific details
  companyId?: string;
  companyName?: string;
  companyRegNo?: string;
  industry?: string;

  // Institution specific details
  accreditationNo?: string;
  category?: 'University' | 'College' | 'Certification Body' | 'Government Authority';
  
  avatarUrl?: string;
  isAuthorized: boolean;
  
  // Public Verifier weekly limit tracking (max 1 per 7-day period)
  weeklyVerificationCount?: number;
  lastVerificationTimestamp?: string;
  
  createdAt?: string;
}

export type InstitutionStatus = 'PENDING' | 'REVIEW' | 'VERIFIED' | 'REJECTED';

export interface Institution {
  id: string;
  name: string;
  code: string;
  category: 'University' | 'College' | 'Certification Body' | 'Government Authority';
  email: string;
  walletAddress: string;
  status: InstitutionStatus;
  votesFor: number;
  votesAgainst: number;
  totalVoters: number;
  votedBy?: string[]; // user or inst IDs that voted
  accreditationNo: string;
  joinedDate: string;
  certificatesIssuedCount: number;
  logoUrl?: string;
  publicKey?: string;
  createdByUserId?: string;
}

export type CertificateStatus = 'VERIFIED' | 'REVOKED' | 'EXPIRED' | 'FLAGGED_FRAUD';

export interface Certificate {
  id: string;
  referenceKey: string; // e.g. REF1774170856412
  studentId?: string;
  studentName: string;
  registerNumber: string;
  studentWallet?: string;
  institutionId: string;
  institutionName: string;
  degree: string;
  department: string;
  cgpa: string;
  issueDate: string;
  expirationDate?: string;
  certificateType: 'Degree' | 'Diploma' | 'Transcript' | 'Professional Certification';
  
  // Cryptographic & Blockchain parameters
  sha256Hash: string;
  merkleRoot: string;
  ipfsCid: string;
  txHash: string;
  blockNumber: number;
  gasSpentGwei: number;
  status: CertificateStatus;
  
  // Verification Statistics
  verificationCount: number;
  lastVerifiedAt?: string;
  qrCodeUrl?: string;
  digitalSignature: string;
  issuerPublicKey?: string;
  signatureAlgorithm?: 'ECDSA_SECP256K1' | 'RSA_PSS_SHA256' | 'ECDSA_P256_SHA256';
  replacesCertificateId?: string;
  replacedByCertificateId?: string;
  revocationReason?: string;
  isOnChainVerified?: boolean;
}

export interface CorrectionRequest {
  id: string;
  certificateId: string;
  referenceKey: string;
  studentId: string;
  studentName: string;
  registerNumber: string;
  institutionId: string;
  reason: string;
  requestedChanges: {
    studentName?: string;
    degree?: string;
    department?: string;
    cgpa?: string;
    issueDate?: string;
  };
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  resolvedAt?: string;
  replacementCertificateId?: string;
  replacementReferenceKey?: string;
}

export interface VerificationLog {
  id: string;
  certificateId: string;
  referenceKey: string;
  verifierName: string;
  verifierRole: UserRole;
  timestamp: string;
  status: 'VALID_MATCH' | 'TAMPERED' | 'REVOKED' | 'NOT_FOUND';
  method: 'BLOOM_FILTER_O1' | 'BLOCKCHAIN_MASTER_LOOKUP' | 'AI_OCR_SCAN';
  ipAddress?: string;
  gasCostEth?: number;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: UserRole;
  action: string;
  details: string;
  timestamp: string;
  txHash?: string;
  category: 'ISSUANCE' | 'GOVERNANCE' | 'VERIFICATION' | 'SECURITY' | 'AUTHENTICATION';
}

export interface BlockchainTransaction {
  txHash: string;
  blockNumber: number;
  from: string;
  to: string;
  contractMethod: string;
  gasUsed: number;
  gasPriceGwei: number;
  timestamp: string;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED';
  payloadSummary: string;
}

export interface FraudAnalysisResult {
  fraudProbability: number; // 0 to 100
  verdict: 'AUTHENTIC' | 'SUSPICIOUS' | 'TAMPERED_FORGERY';
  confidenceScore: number;
  ocrExtractedName?: string;
  ocrExtractedDegree?: string;
  ocrExtractedCgpa?: string;
  ocrExtractedIssuer?: string;
  findings: string[];
  visualAnomaliesDetected: boolean;
  summary: string;
}

export interface CandidateApplication {
  id: string;
  studentId: string;
  studentName: string;
  registerNumber: string;
  companyId: string;
  companyName: string;
  jobPosition: string;
  certificateId: string;
  referenceKey: string;
  sha256Hash: string;
  appliedDate: string;
  status: 'APPLIED' | 'VERIFIED' | 'REJECTED' | 'SHORTLISTED';
  verificationResult?: 'VALID CERTIFICATE' | 'TAMPERED' | 'PENDING';
  notes?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  timestamp: string;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
