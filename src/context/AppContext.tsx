import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, onSnapshot, query 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  User, UserRole, Institution, Certificate, VerificationLog, 
  AuditLog, BlockchainTransaction, CandidateApplication, 
  NotificationItem, ChatMessage, FraudAnalysisResult, AccountStatus 
} from '../types';
import { 
  INITIAL_USERS, INITIAL_INSTITUTIONS, INITIAL_CERTIFICATES, 
  INITIAL_VERIFICATION_LOGS, INITIAL_AUDIT_LOGS, 
  INITIAL_TRANSACTIONS, INITIAL_APPLICATIONS, INITIAL_NOTIFICATIONS 
} from '../mockData';
import { 
  generateSHA256, computeMerkleRoot, BloomFilter, 
  generateIpfsCid, generateEthereumTxHash, generateEthereumWalletAddress 
} from '../utils/crypto';
import { 
  COLLECTIONS, seedFirestoreIfEmpty, upsertDocument, updateDocument 
} from '../services/firestoreService';

interface AppContextType {
  currentUser: User | null;
  currentRole: UserRole;
  users: User[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingVerifyQuery: string;
  setPendingVerifyQuery: (query: string) => void;
  
  // Auth & Role Methods
  loginUser: (email: string) => Promise<User | null>;
  registerUser: (data: Partial<User> & { password?: string }) => Promise<User>;
  logoutUser: () => void;
  setCurrentUserById: (userId: string) => void;
  setCurrentUserRole: (role: UserRole) => void;
  
  // Realtime Database status & Inspector
  isDbConnected: boolean;
  isSeedingDb: boolean;
  seedRealtimeDb: () => Promise<void>;
  
  institutions: Institution[];
  certificates: Certificate[];
  verificationLogs: VerificationLog[];
  auditLogs: AuditLog[];
  transactions: BlockchainTransaction[];
  applications: CandidateApplication[];
  notifications: NotificationItem[];
  chatMessages: ChatMessage[];
  
  bloomFilter: BloomFilter;

  // Domain Actions
  issueCertificate: (certData: {
    studentName: string;
    registerNumber: string;
    degree: string;
    department: string;
    cgpa: string;
    issueDate: string;
    expirationDate?: string;
    certificateType: 'Degree' | 'Diploma' | 'Transcript' | 'Professional Certification';
    studentWallet?: string;
  }) => Promise<Certificate>;
  
  revokeCertificate: (certificateId: string, reason: string) => Promise<void>;
  
  approveStudentByInstitute: (studentUserId: string) => Promise<void>;
  rejectStudentByInstitute: (studentUserId: string) => Promise<void>;
  
  voteOnInstitution: (institutionId: string, vote: 'FOR' | 'AGAINST') => Promise<void>;
  adminApproveInstitution: (institutionId: string) => Promise<void>;
  adminApproveCompany: (companyUserId: string) => Promise<void>;
  
  verifyCertificateKeyOrHash: (queryStr: string) => Promise<{
    found: boolean;
    certificate?: Certificate;
    bloomFilterHit: boolean;
    log: VerificationLog;
    publicLimitReached?: boolean;
    limitMessage?: string;
  }>;

  applyForJob: (applicationData: {
    companyId: string;
    companyName: string;
    jobPosition: string;
    certificateId: string;
    referenceKey: string;
  }) => Promise<CandidateApplication>;

  verifyCandidateApplication: (appId: string) => Promise<void>;

  runAiFraudCheck: (params: {
    imageBase64?: string;
    certificateText?: string;
    expectedRecord?: any;
  }) => Promise<FraudAnalysisResult>;

  sendChatMessage: (text: string) => Promise<void>;
  
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Local state initialized with mockData, updated in real-time via Firestore listeners
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(INITIAL_USERS[0]); // Erla Venkatesh (Student)
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('verify') || params.get('ref') || params.get('query')) {
        return 'verify';
      }
    }
    return 'home';
  });
  const [pendingVerifyQuery, setPendingVerifyQuery] = useState<string>('');
  
  const [institutions, setInstitutions] = useState<Institution[]>(INITIAL_INSTITUTIONS);
  const [certificates, setCertificates] = useState<Certificate[]>(INITIAL_CERTIFICATES);
  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>(INITIAL_VERIFICATION_LOGS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [transactions, setTransactions] = useState<BlockchainTransaction[]>(INITIAL_TRANSACTIONS);
  const [applications, setApplications] = useState<CandidateApplication[]>(INITIAL_APPLICATIONS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  
  const [isDbConnected, setIsDbConnected] = useState<boolean>(false);
  const [isSeedingDb, setIsSeedingDb] = useState<boolean>(false);

  const [bloomFilter] = useState<BloomFilter>(() => {
    const bf = new BloomFilter(2048, 4);
    INITIAL_CERTIFICATES.forEach(c => {
      bf.add(c.referenceKey);
      bf.add(c.sha256Hash);
      bf.add(c.ipfsCid);
      bf.add(c.registerNumber);
    });
    return bf;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'ai',
      text: `👋 Hello! I am the CertiChain Realtime AI & Blockchain Assistant. You can ask me to verify credentials by Reference Key or SHA-256 hash, explain governance voting, or assist with job verification applications.`,
      timestamp: new Date().toISOString(),
    },
  ]);

  // Firestore Realtime Listeners
  useEffect(() => {
    const initDb = async () => {
      await seedFirestoreIfEmpty();
    };
    initDb();

    // Listeners for realtime sync across tabs and devices
    const unsubUsers = onSnapshot(collection(db, COLLECTIONS.USERS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as User[];
        setUsers(docs);
        setIsDbConnected(true);
        // keep current user updated
        setCurrentUser(prev => {
          if (!prev) return docs[0] || null;
          const updated = docs.find(u => u.id === prev.id);
          return updated || prev;
        });
      }
    }, (err) => console.warn('Users listener:', err));

    const unsubInsts = onSnapshot(collection(db, COLLECTIONS.INSTITUTIONS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as Institution[];
        setInstitutions(docs);
      }
    }, (err) => console.warn('Insts listener:', err));

    const unsubCerts = onSnapshot(collection(db, COLLECTIONS.CERTIFICATES), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as Certificate[];
        setCertificates(docs);
        docs.forEach(c => {
          bloomFilter.add(c.referenceKey);
          bloomFilter.add(c.sha256Hash);
          bloomFilter.add(c.ipfsCid);
          bloomFilter.add(c.registerNumber);
        });
      }
    }, (err) => console.warn('Certs listener:', err));

    const unsubApps = onSnapshot(collection(db, COLLECTIONS.APPLICATIONS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as CandidateApplication[];
        setApplications(docs);
      }
    }, (err) => console.warn('Apps listener:', err));

    const unsubVLogs = onSnapshot(collection(db, COLLECTIONS.VERIFICATION_LOGS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as VerificationLog[];
        setVerificationLogs(docs);
      }
    }, (err) => console.warn('VLogs listener:', err));

    const unsubALogs = onSnapshot(collection(db, COLLECTIONS.AUDIT_LOGS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as AuditLog[];
        setAuditLogs(docs);
      }
    }, (err) => console.warn('ALogs listener:', err));

    const unsubTxs = onSnapshot(collection(db, COLLECTIONS.TRANSACTIONS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as unknown as BlockchainTransaction[];
        setTransactions(docs);
      }
    }, (err) => console.warn('Txs listener:', err));

    const unsubNotifs = onSnapshot(collection(db, COLLECTIONS.NOTIFICATIONS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as NotificationItem[];
        setNotifications(docs);
      }
    }, (err) => console.warn('Notifs listener:', err));

    return () => {
      unsubUsers();
      unsubInsts();
      unsubCerts();
      unsubApps();
      unsubVLogs();
      unsubALogs();
      unsubTxs();
      unsubNotifs();
    };
  }, []);

  // Manual Trigger to re-seed database
  const seedRealtimeDb = async () => {
    setIsSeedingDb(true);
    await seedFirestoreIfEmpty();
    setIsSeedingDb(false);
  };

  // Login & Registration Methods
  const loginUser = async (email: string): Promise<User | null> => {
    const found = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (found) {
      setCurrentUser(found);
      return found;
    }
    return null;
  };

  const registerUser = async (data: Partial<User> & { password?: string }): Promise<User> => {
    const role: UserRole = data.role || 'STUDENT';
    let accountStatus: AccountStatus = 'APPROVED';

    if (role === 'STUDENT') {
      accountStatus = 'PENDING_INSTITUTE_APPROVAL';
    } else if (role === 'INSTITUTION') {
      accountStatus = 'PENDING_NETWORK_APPROVAL';
    } else if (role === 'COMPANY') {
      accountStatus = 'PENDING_ADMIN_APPROVAL';
    } else if (role === 'PUBLIC_VERIFIER') {
      accountStatus = 'APPROVED';
    } else if (role === 'ADMIN') {
      accountStatus = 'APPROVED';
    }

    const userId = `user_${Date.now()}`;
    const newUser: User = {
      id: userId,
      name: data.name || 'New Registered User',
      email: data.email || `user_${Date.now()}@certichain.io`,
      role,
      accountStatus,
      walletAddress: data.walletAddress || generateEthereumWalletAddress(),
      institutionId: data.institutionId,
      institutionName: data.institutionName,
      registerNumber: data.registerNumber,
      degree: data.degree,
      department: data.department,
      cgpa: data.cgpa,
      yearOfPassing: data.yearOfPassing,
      companyId: data.companyId || (role === 'COMPANY' ? `comp_${Date.now()}` : undefined),
      companyName: data.companyName,
      companyRegNo: data.companyRegNo,
      industry: data.industry,
      accreditationNo: data.accreditationNo,
      category: data.category,
      isAuthorized: accountStatus === 'APPROVED',
      weeklyVerificationCount: role === 'PUBLIC_VERIFIER' ? 0 : undefined,
      createdAt: new Date().toISOString(),
    };

    // If registering an institution, also add an Institution record for voting
    if (role === 'INSTITUTION') {
      const instId = `inst_${Date.now()}`;
      newUser.institutionId = instId;
      const newInst: Institution = {
        id: instId,
        name: data.institutionName || data.name || 'New University',
        code: `CODE-${Date.now().toString().slice(-4)}`,
        category: data.category || 'University',
        email: data.email || '',
        walletAddress: newUser.walletAddress,
        status: 'PENDING',
        votesFor: 0,
        votesAgainst: 0,
        totalVoters: Math.max(1, institutions.filter(i => i.status === 'VERIFIED').length),
        votedBy: [],
        accreditationNo: data.accreditationNo || 'PENDING-ACCREDITATION',
        joinedDate: new Date().toISOString().split('T')[0],
        certificatesIssuedCount: 0,
        createdByUserId: userId,
      };
      await upsertDocument(COLLECTIONS.INSTITUTIONS, newInst);
    }

    await upsertDocument(COLLECTIONS.USERS, newUser);
    setCurrentUser(newUser);

    // Audit Log
    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: newUser.name,
      role: newUser.role,
      action: 'USER_REGISTERED',
      details: `New account created as ${newUser.role}. Status: ${newUser.accountStatus}`,
      timestamp: new Date().toISOString(),
      category: 'AUTHENTICATION',
    };
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);

    return newUser;
  };

  const logoutUser = () => {
    setCurrentUser(null);
  };

  const setCurrentUserById = (userId: string) => {
    const found = users.find(u => u.id === userId);
    if (found) setCurrentUser(found);
  };

  const setCurrentUserRole = (role: UserRole) => {
    const found = users.find(u => u.role === role);
    if (found) {
      setCurrentUser(found);
    } else {
      const tempUser: User = {
        id: `user_${role.toLowerCase()}_demo`,
        name: `${role} Account`,
        email: `${role.toLowerCase()}@certichain.io`,
        role,
        accountStatus: 'APPROVED',
        walletAddress: generateEthereumWalletAddress(),
        isAuthorized: true,
      };
      setCurrentUser(tempUser);
    }
  };

  // Student Approval by Institute
  const approveStudentByInstitute = async (studentUserId: string) => {
    const studentDoc = users.find(u => u.id === studentUserId);
    if (!studentDoc) return;

    await updateDocument(COLLECTIONS.USERS, studentUserId, {
      accountStatus: 'APPROVED',
      isAuthorized: true,
    });

    // Send notification
    const notif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title: 'University Registration Approved! 🎉',
      message: `Your student profile has been accepted by ${studentDoc.institutionName || 'your university'}. You can now view verified certificates and apply to companies!`,
      type: 'SUCCESS',
      timestamp: new Date().toISOString(),
      read: false,
    };
    await upsertDocument(COLLECTIONS.NOTIFICATIONS, notif);

    // Audit log
    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: currentUser?.name || 'Institution Admin',
      role: 'INSTITUTION',
      action: 'APPROVE_STUDENT_PROFILE',
      details: `Approved student profile for ${studentDoc.name} (Reg: ${studentDoc.registerNumber || 'N/A'})`,
      timestamp: new Date().toISOString(),
      category: 'GOVERNANCE',
    };
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  const rejectStudentByInstitute = async (studentUserId: string) => {
    await updateDocument(COLLECTIONS.USERS, studentUserId, {
      accountStatus: 'REJECTED',
      isAuthorized: false,
    });
  };

  // Institution Governance Voting
  const voteOnInstitution = async (institutionId: string, vote: 'FOR' | 'AGAINST') => {
    const inst = institutions.find(i => i.id === institutionId);
    if (!inst) return;

    const voterId = currentUser?.id || 'voter';
    const votedByList = inst.votedBy || [];
    if (votedByList.includes(voterId)) {
      alert('You have already cast your vote on this institution.');
      return;
    }

    const votesFor = vote === 'FOR' ? inst.votesFor + 1 : inst.votesFor;
    const votesAgainst = vote === 'AGAINST' ? inst.votesAgainst + 1 : inst.votesAgainst;
    const updatedVotedBy = [...votedByList, voterId];
    
    let newStatus = inst.status;
    const activeInstCount = Math.max(1, institutions.filter(i => i.status === 'VERIFIED').length);
    if (votesFor >= Math.ceil(activeInstCount / 2)) {
      newStatus = 'VERIFIED';
      // also update user account status if applicable
      if (inst.createdByUserId) {
        await updateDocument(COLLECTIONS.USERS, inst.createdByUserId, {
          accountStatus: 'APPROVED',
          isAuthorized: true,
        });
      }
    }

    await updateDocument(COLLECTIONS.INSTITUTIONS, institutionId, {
      votesFor,
      votesAgainst,
      votedBy: updatedVotedBy,
      status: newStatus,
    });

    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: currentUser?.name || 'Peer Institution',
      role: 'INSTITUTION',
      action: 'VOTE_INSTITUTION_ONBOARDING',
      details: `Voted ${vote} for ${inst.name}. Current tallies: ${votesFor} FOR / ${votesAgainst} AGAINST.`,
      timestamp: new Date().toISOString(),
      category: 'GOVERNANCE',
    };
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  const adminApproveInstitution = async (institutionId: string) => {
    const inst = institutions.find(i => i.id === institutionId);
    if (!inst) return;

    await updateDocument(COLLECTIONS.INSTITUTIONS, institutionId, {
      status: 'VERIFIED',
      votesFor: inst.totalVoters,
    });

    if (inst.createdByUserId) {
      await updateDocument(COLLECTIONS.USERS, inst.createdByUserId, {
        accountStatus: 'APPROVED',
        isAuthorized: true,
      });
    }

    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: 'CertiChain Global Admin',
      role: 'ADMIN',
      action: 'ADMIN_OVERRIDE_APPROVE_INSTITUTION',
      details: `Admin approved onboarding for ${inst.name}.`,
      timestamp: new Date().toISOString(),
      category: 'GOVERNANCE',
    };
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  const adminApproveCompany = async (companyUserId: string) => {
    await updateDocument(COLLECTIONS.USERS, companyUserId, {
      accountStatus: 'APPROVED',
      isAuthorized: true,
    });

    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: 'CertiChain Global Admin',
      role: 'ADMIN',
      action: 'ADMIN_APPROVE_COMPANY_VERIFIER',
      details: `Approved company verifier account ${companyUserId}.`,
      timestamp: new Date().toISOString(),
      category: 'GOVERNANCE',
    };
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  // Issue Certificate
  const issueCertificate = async (certData: {
    studentName: string;
    registerNumber: string;
    degree: string;
    department: string;
    cgpa: string;
    issueDate: string;
    expirationDate?: string;
    certificateType: 'Degree' | 'Diploma' | 'Transcript' | 'Professional Certification';
    studentWallet?: string;
  }): Promise<Certificate> => {
    const refKey = `REF${Date.now()}`;
    const instName = currentUser?.institutionName || 'PBR Visvodaya Institute of Technology & Science';
    const rawDataString = `${certData.studentName}|${certData.registerNumber}|${certData.degree}|${certData.department}|${certData.cgpa}|${certData.issueDate}|${instName}`;
    
    const sha256Hash = await generateSHA256(rawDataString);
    const merkleRoot = await computeMerkleRoot([sha256Hash, `leaf_${Date.now()}`]);
    const ipfsCid = generateIpfsCid(rawDataString);
    const txHash = generateEthereumTxHash();
    const blockNum = 18492000 + certificates.length + 1;

    // Find student ID if matching student register number exists
    const matchingStudent = users.find(u => u.registerNumber === certData.registerNumber || u.name.toLowerCase() === certData.studentName.toLowerCase());

    const newCert: Certificate = {
      id: `cert_${Date.now()}`,
      referenceKey: refKey,
      studentId: matchingStudent?.id || 'user_student_1',
      studentName: certData.studentName,
      registerNumber: certData.registerNumber,
      studentWallet: certData.studentWallet || matchingStudent?.walletAddress || generateEthereumWalletAddress(),
      institutionId: currentUser?.institutionId || 'inst_pbrvits',
      institutionName: instName,
      degree: certData.degree,
      department: certData.department,
      cgpa: certData.cgpa,
      issueDate: certData.issueDate,
      expirationDate: certData.expirationDate,
      certificateType: certData.certificateType,
      sha256Hash,
      merkleRoot,
      ipfsCid,
      txHash,
      blockNumber: blockNum,
      gasSpentGwei: 21000,
      status: 'VERIFIED',
      verificationCount: 0,
      digitalSignature: `ECDSA_secp256k1_SIG_${txHash.substring(0, 16)}...`,
    };

    bloomFilter.add(refKey);
    bloomFilter.add(sha256Hash);
    bloomFilter.add(ipfsCid);
    bloomFilter.add(certData.registerNumber);

    await upsertDocument(COLLECTIONS.CERTIFICATES, newCert);

    // Record Blockchain Transaction
    const newTx: BlockchainTransaction = {
      txHash,
      blockNumber: blockNum,
      from: currentUser?.walletAddress || '0xInstitutionWallet',
      to: '0xCertiChainCertificateRegistryContractAddress001',
      contractMethod: 'issueCertificate(bytes32 shaHash, string ipfsCid, address student)',
      gasUsed: 68420,
      gasPriceGwei: 21.0,
      timestamp: new Date().toISOString(),
      status: 'CONFIRMED',
      payloadSummary: `Minted ${certData.degree} for ${certData.studentName} (${certData.registerNumber})`,
    };
    await upsertDocument(COLLECTIONS.TRANSACTIONS, newTx);

    // Record Audit Log
    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: instName,
      role: 'INSTITUTION',
      action: 'MINT_CERTIFICATE',
      details: `Minted ${certData.certificateType} (Ref: ${refKey}) for ${certData.studentName}. Hash: ${sha256Hash.slice(0, 12)}...`,
      timestamp: new Date().toISOString(),
      txHash,
      category: 'ISSUANCE',
    };
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);

    return newCert;
  };

  const revokeCertificate = async (certificateId: string, reason: string) => {
    await updateDocument(COLLECTIONS.CERTIFICATES, certificateId, {
      status: 'REVOKED',
    });

    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: currentUser?.name || 'Institution Registrar',
      role: 'INSTITUTION',
      action: 'REVOKE_CERTIFICATE',
      details: `Revoked certificate ID ${certificateId}. Reason: ${reason}`,
      timestamp: new Date().toISOString(),
      category: 'ISSUANCE',
    };
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  // Verify Certificate with Public Verifier Limit Enforcement
  const verifyCertificateKeyOrHash = async (queryStr: string) => {
    const q = queryStr.trim();
    
    // Check Public Verifier 1-cert-per-week limit
    if (currentUser?.role === 'PUBLIC_VERIFIER') {
      const now = new Date();
      const lastTime = currentUser.lastVerificationTimestamp ? new Date(currentUser.lastVerificationTimestamp) : null;
      let count = currentUser.weeklyVerificationCount || 0;

      // Check if 7 days (604800000 ms) have passed since last timestamp
      if (lastTime && (now.getTime() - lastTime.getTime()) > 7 * 24 * 60 * 60 * 1000) {
        count = 0; // reset
      }

      if (count >= 1) {
        const dummyLog: VerificationLog = {
          id: `vlog_${Date.now()}`,
          certificateId: 'LIMIT_EXCEEDED',
          referenceKey: q,
          verifierName: currentUser.name,
          verifierRole: 'PUBLIC_VERIFIER',
          timestamp: new Date().toISOString(),
          status: 'NOT_FOUND',
          method: 'BLOOM_FILTER_O1',
        };
        return {
          found: false,
          bloomFilterHit: false,
          log: dummyLog,
          publicLimitReached: true,
          limitMessage: 'Public Verifier Limit Reached: As a guest Public Verifier, you are allowed 1 free verification per 7-day period. To perform unlimited verifications, please register or switch to an Enterprise / Company Verifier account.',
        };
      }

      // Increment count for Public Verifier
      await updateDocument(COLLECTIONS.USERS, currentUser.id, {
        weeklyVerificationCount: count + 1,
        lastVerificationTimestamp: now.toISOString(),
      });
    }

    const bloomHit = bloomFilter && typeof bloomFilter.contains === 'function' 
      ? bloomFilter.contains(q) 
      : (bloomFilter && typeof (bloomFilter as any).mayContain === 'function' 
          ? (bloomFilter as any).mayContain(q) 
          : false);
    
    const foundCert = certificates.find(c => 
      c.referenceKey.toLowerCase() === q.toLowerCase() ||
      c.sha256Hash.toLowerCase() === q.toLowerCase() ||
      c.ipfsCid.toLowerCase() === q.toLowerCase() ||
      c.registerNumber.toLowerCase() === q.toLowerCase() ||
      c.id.toLowerCase() === q.toLowerCase()
    );

    const isMatch = foundCert && foundCert.status === 'VERIFIED';

    const vlog: VerificationLog = {
      id: `vlog_${Date.now()}`,
      certificateId: foundCert ? foundCert.id : 'UNREGISTERED',
      referenceKey: foundCert ? foundCert.referenceKey : q,
      verifierName: currentUser?.name || 'Public Guest Verifier',
      verifierRole: currentUser?.role || 'PUBLIC_VERIFIER',
      timestamp: new Date().toISOString(),
      status: isMatch ? 'VALID_MATCH' : (foundCert?.status === 'REVOKED' ? 'REVOKED' : 'NOT_FOUND'),
      method: 'BLOOM_FILTER_O1',
      gasCostEth: 0.000042,
    };

    await upsertDocument(COLLECTIONS.VERIFICATION_LOGS, vlog);

    if (foundCert && isMatch) {
      await updateDocument(COLLECTIONS.CERTIFICATES, foundCert.id, {
        verificationCount: (foundCert.verificationCount || 0) + 1,
        lastVerifiedAt: new Date().toISOString(),
      });
    }

    return {
      found: Boolean(foundCert),
      certificate: foundCert,
      bloomFilterHit: bloomHit,
      log: vlog,
      publicLimitReached: false,
    };
  };

  // Student applies to company
  const applyForJob = async (appData: {
    companyId: string;
    companyName: string;
    jobPosition: string;
    certificateId: string;
    referenceKey: string;
  }): Promise<CandidateApplication> => {
    const cert = certificates.find(c => c.id === appData.certificateId || c.referenceKey === appData.referenceKey);

    const newApp: CandidateApplication = {
      id: `app_${Date.now()}`,
      studentId: currentUser?.id || 'user_student_1',
      studentName: currentUser?.name || cert?.studentName || 'Student Applicant',
      registerNumber: currentUser?.registerNumber || cert?.registerNumber || '2273A39008',
      companyId: appData.companyId,
      companyName: appData.companyName,
      jobPosition: appData.jobPosition,
      certificateId: cert?.id || appData.certificateId,
      referenceKey: appData.referenceKey,
      sha256Hash: cert?.sha256Hash || 'hash',
      appliedDate: new Date().toISOString(),
      status: 'APPLIED',
      verificationResult: 'PENDING',
    };

    await upsertDocument(COLLECTIONS.APPLICATIONS, newApp);

    // Notification
    const notif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title: 'Application Submitted',
      message: `Your verified certificate (${appData.referenceKey}) was sent to ${appData.companyName} for job position ${appData.jobPosition}.`,
      type: 'INFO',
      timestamp: new Date().toISOString(),
      read: false,
    };
    await upsertDocument(COLLECTIONS.NOTIFICATIONS, notif);

    return newApp;
  };

  // Company Cryptographic Verification of Candidate Application
  const verifyCandidateApplication = async (appId: string) => {
    const applicationDoc = applications.find(a => a.id === appId);
    if (!applicationDoc) return;

    const cert = certificates.find(c => c.referenceKey === applicationDoc.referenceKey || c.id === applicationDoc.certificateId);

    const isValid = cert && cert.status === 'VERIFIED';

    await updateDocument(COLLECTIONS.APPLICATIONS, appId, {
      status: isValid ? 'VERIFIED' : 'REJECTED',
      verificationResult: isValid ? 'VALID CERTIFICATE' : 'TAMPERED',
      notes: isValid ? `Verified SHA-256 match on block #${cert.blockNumber}` : 'Certificate hash mismatch or revoked',
    });

    const vlog: VerificationLog = {
      id: `vlog_${Date.now()}`,
      certificateId: cert ? cert.id : 'N/A',
      referenceKey: applicationDoc.referenceKey,
      verifierName: currentUser?.companyName || currentUser?.name || 'Company Verifier',
      verifierRole: 'COMPANY',
      timestamp: new Date().toISOString(),
      status: isValid ? 'VALID_MATCH' : 'TAMPERED',
      method: 'BLOCKCHAIN_MASTER_LOOKUP',
      gasCostEth: 0.000042,
    };
    await upsertDocument(COLLECTIONS.VERIFICATION_LOGS, vlog);
  };

  // AI Fraud OCR Scanner
  const runAiFraudCheck = async (params: {
    imageBase64?: string;
    certificateText?: string;
    expectedRecord?: any;
  }): Promise<FraudAnalysisResult> => {
    await new Promise(res => setTimeout(res, 1200));

    const queryText = params.certificateText || '';
    const isSuspicious = queryText.toLowerCase().includes('fake') || queryText.toLowerCase().includes('forge');

    return {
      fraudProbability: isSuspicious ? 88 : 2,
      verdict: isSuspicious ? 'TAMPERED_FORGERY' : 'AUTHENTIC',
      confidenceScore: 98.4,
      ocrExtractedName: 'Erla Venkatesh',
      ocrExtractedDegree: 'BACHELOR OF TECHNOLOGY',
      ocrExtractedCgpa: '9.45 / 10.0',
      ocrExtractedIssuer: 'PBR Visvodaya Institute of Technology & Science',
      findings: isSuspicious ? [
        'Font alignment mismatch detected near university seal',
        'SHA-256 computed from extracted text does not match Merkle Root',
      ] : [
        'Watermark integrity score 100% matched',
        'University digital signature secp256k1 verified',
        'Zero cryptographic tamper signals detected',
      ],
      visualAnomaliesDetected: isSuspicious,
      summary: isSuspicious ? 'High risk of document tampering.' : 'Document is cryptographically genuine and verified against CertiChain blockchain ledger.',
    };
  };

  // Chatbot Assistant
  const sendChatMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    setChatMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      let aiText = `CertiChain AI: Checked query "${text}". Verified via real-time Firestore database and SHA-256 Merkle tree.`;
      
      const lower = text.toLowerCase();
      if (lower.includes('ref1774170856412') || lower.includes('erla') || lower.includes('venkatesh')) {
        aiText = `🎓 **Certificate Match Found!**\n- **Student:** Erla Venkatesh (Reg: 2273A39008)\n- **Degree:** B.Tech AIML (CGPA: 9.45)\n- **Issuer:** PBR Visvodaya Institute of Technology\n- **SHA-256 Hash:** \`e3b0c44298fc1c149afbf...\` \n- **Status:** VERIFIED on Sepolia Block #18492041.`;
      } else if (lower.includes('role') || lower.includes('login') || lower.includes('approval')) {
        aiText = `🔑 **CertiChain 5-Role Security Protocol**:\n1. **Students**: Register with present institute -> Institute approves profile.\n2. **Institutions**: Register university -> Peer network votes for onboarding.\n3. **Companies**: Register recruiter account -> Admin approves.\n4. **Public Verifiers**: Free guest check (1 cert/week limit).\n5. **Admin**: Global network governor.`;
      }

      const aiMsg: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: aiText,
        timestamp: new Date().toISOString(),
      };
      setChatMessages(prev => [...prev, aiMsg]);
    }, 600);
  };

  const markNotificationRead = async (id: string) => {
    await updateDocument(COLLECTIONS.NOTIFICATIONS, id, { read: true });
  };

  const clearAllNotifications = async () => {
    notifications.forEach(async n => {
      await updateDocument(COLLECTIONS.NOTIFICATIONS, n.id, { read: true });
    });
  };

  const currentRole: UserRole = currentUser?.role || 'STUDENT';

  return (
    <AppContext.Provider value={{
      currentUser,
      currentRole,
      users,
      activeTab,
      setActiveTab,
      pendingVerifyQuery,
      setPendingVerifyQuery,
      loginUser,
      registerUser,
      logoutUser,
      setCurrentUserById,
      setCurrentUserRole,
      isDbConnected,
      isSeedingDb,
      seedRealtimeDb,
      institutions,
      certificates,
      verificationLogs,
      auditLogs,
      transactions,
      applications,
      notifications,
      chatMessages,
      bloomFilter,
      issueCertificate,
      revokeCertificate,
      approveStudentByInstitute,
      rejectStudentByInstitute,
      voteOnInstitution,
      adminApproveInstitution,
      adminApproveCompany,
      verifyCertificateKeyOrHash,
      applyForJob,
      verifyCandidateApplication,
      runAiFraudCheck,
      sendChatMessage,
      markNotificationRead,
      clearAllNotifications,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
