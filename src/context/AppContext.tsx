import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, onSnapshot 
} from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth, db, googleProvider } from '../lib/firebase';
import { 
  User, UserRole, Institution, Certificate, CorrectionRequest, VerificationLog, 
  AuditLog, BlockchainTransaction, CandidateApplication, 
  NotificationItem, ChatMessage, FraudAnalysisResult, AccountStatus 
} from '../types';
import { 
  INITIAL_USERS, INITIAL_INSTITUTIONS, INITIAL_CERTIFICATES, 
  INITIAL_VERIFICATION_LOGS, INITIAL_AUDIT_LOGS, 
  INITIAL_TRANSACTIONS, INITIAL_APPLICATIONS, INITIAL_NOTIFICATIONS 
} from '../mockData';
import { 
  generateSHA256, computeMerkleRoot, BloomFilter, DEFAULT_BLOOM_FILTER_BITS,
  generateIpfsCid, generateEthereumTxHash, generateEthereumWalletAddress,
  generateInstitutionKeyPair, signHashWithPrivateKey
} from '../utils/crypto';
import { 
  COLLECTIONS, seedFirestoreIfEmpty, upsertDocument, updateDocument 
} from '../services/firestoreService';
import { 
  connectMetaMaskWallet, isMetaMaskAvailable, isContractConfigured,
  signHashWithMetaMask, addCertificateOnChain, verifyCertificateOnChain
} from '../services/web3Service';
import { pinCertificateToIpfs } from '../services/ipfsService';

interface AppContextType {
  currentUser: User | null;
  currentRole: UserRole;
  users: User[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingVerifyQuery: string;
  setPendingVerifyQuery: (query: string) => void;
  
  // Auth & Role Methods
  loginUser: (email: string, password?: string) => Promise<User | null>;
  loginWithGoogle: () => Promise<User | null>;
  registerUser: (data: Partial<User> & { password?: string }) => Promise<User>;
  logoutUser: () => Promise<void>;
  setCurrentUserById: (userId: string) => void;
  setCurrentUserRole: (role: UserRole) => void;
  connectedWallet: string | null;
  connectWallet: () => Promise<string | null>;
  
  // Realtime Database status & Inspector
  isDbConnected: boolean;
  isSeedingDb: boolean;
  seedRealtimeDb: () => Promise<void>;
  resetDemoPendingData: () => Promise<void>;
  
  institutions: Institution[];
  certificates: Certificate[];
  correctionRequests: CorrectionRequest[];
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

  requestCertificateCorrection: (params: {
    certificateId: string;
    reason: string;
    requestedChanges: CorrectionRequest['requestedChanges'];
  }) => Promise<CorrectionRequest>;
  correctDefectiveCertificate: (
    requestId: string,
    updatedData?: Partial<Certificate>
  ) => Promise<Certificate | null>;
  rejectCertificateCorrection: (requestId: string, reason: string) => Promise<void>;
  
  approveStudentByInstitute: (studentUserId: string) => Promise<void>;
  rejectStudentByInstitute: (studentUserId: string) => Promise<void>;
  
  voteOnInstitution: (institutionId: string, vote: 'FOR' | 'AGAINST') => Promise<void>;
  adminApproveInstitution: (institutionId: string) => Promise<void>;
  adminApproveCompany: (companyUserId: string) => Promise<void>;
  approveCompanyByAdmin: (companyUserId: string) => Promise<void>;
  rejectCompanyByAdmin: (companyUserId: string) => Promise<void>;
  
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
    mimeType?: string;
    certificateText?: string;
    expectedRecord?: any;
  }) => Promise<FraudAnalysisResult>;

  runAiOcr: (imageBase64: string, mimeType?: string) => Promise<{
    studentName?: string;
    registerNumber?: string;
    institutionName?: string;
    degree?: string;
    department?: string;
    cgpa?: string;
    issueDate?: string;
    referenceKey?: string;
    rawText?: string;
  }>;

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
  const [correctionRequests, setCorrectionRequests] = useState<CorrectionRequest[]>([]);
  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>(INITIAL_VERIFICATION_LOGS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [transactions, setTransactions] = useState<BlockchainTransaction[]>(INITIAL_TRANSACTIONS);
  const [applications, setApplications] = useState<CandidateApplication[]>(INITIAL_APPLICATIONS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
  
  const [isDbConnected, setIsDbConnected] = useState<boolean>(false);
  const [isSeedingDb, setIsSeedingDb] = useState<boolean>(false);

  const [bloomFilter] = useState<BloomFilter>(() => {
    const bf = new BloomFilter(DEFAULT_BLOOM_FILTER_BITS, 4);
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
        // Ensure core seeded demo accounts (including ADMIN) remain available if Firestore was seeded earlier
        const docIds = new Set(docs.map(d => d.id));
        const merged = [...docs, ...INITIAL_USERS.filter(u => !docIds.has(u.id))];
        setUsers(merged);
        setIsDbConnected(true);
        // keep current user updated
        setCurrentUser(prev => {
          if (!prev) return merged[0] || null;
          const updated = merged.find(u => u.id === prev.id);
          return updated || prev;
        });
      }
    }, (err) => console.warn('Users listener:', err));

    const unsubInsts = onSnapshot(collection(db, COLLECTIONS.INSTITUTIONS), (snap) => {
      if (!snap.empty) {
        const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as Institution[];
        const docIds = new Set(docs.map(d => d.id));
        setInstitutions([...docs, ...INITIAL_INSTITUTIONS.filter(i => !docIds.has(i.id))]);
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

    const unsubCorrections = onSnapshot(collection(db, COLLECTIONS.CORRECTION_REQUESTS), (snap) => {
      const docs = snap.docs.map(d => ({ ...d.data(), id: d.id })) as CorrectionRequest[];
      setCorrectionRequests(docs);
    }, (err) => console.warn('Corrections listener:', err));

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser?.email) {
        setUsers(latestUsers => {
          const matched = latestUsers.find(u => u.email.toLowerCase() === fbUser.email!.toLowerCase());
          if (matched) setCurrentUser(matched);
          return latestUsers;
        });
      }
    });

    return () => {
      unsubUsers();
      unsubInsts();
      unsubCerts();
      unsubApps();
      unsubVLogs();
      unsubALogs();
      unsubTxs();
      unsubNotifs();
      unsubCorrections();
      unsubAuth();
    };
  }, []);

  // Manual Trigger to re-seed database
  const seedRealtimeDb = async () => {
    setIsSeedingDb(true);
    await seedFirestoreIfEmpty();
    setIsSeedingDb(false);
  };

  // Restore sample pending student, university, and company records for governance/testing
  const resetDemoPendingData = async () => {
    const pendingStudent = INITIAL_USERS.find(u => u.id === 'user_student_2');
    const pendingCompany = INITIAL_USERS.find(u => u.id === 'user_company_2');
    const pendingInst = INITIAL_INSTITUTIONS.find(i => i.id === 'inst_vignan_pending');

    if (pendingStudent) {
      setUsers(prev => prev.map(u => u.id === pendingStudent.id ? pendingStudent : u));
      await upsertDocument(COLLECTIONS.USERS, pendingStudent);
    }
    if (pendingCompany) {
      setUsers(prev => prev.map(u => u.id === pendingCompany.id ? pendingCompany : u));
      await upsertDocument(COLLECTIONS.USERS, pendingCompany);
    }
    if (pendingInst) {
      setInstitutions(prev => {
        const exists = prev.some(i => i.id === pendingInst.id);
        return exists ? prev.map(i => i.id === pendingInst.id ? pendingInst : i) : [pendingInst, ...prev];
      });
      await upsertDocument(COLLECTIONS.INSTITUTIONS, pendingInst);
    }
  };

  const connectWallet = async (): Promise<string | null> => {
    try {
      const { address } = await connectMetaMaskWallet();
      setConnectedWallet(address);
      if (currentUser) {
        await updateDocument(COLLECTIONS.USERS, currentUser.id, { walletAddress: address });
      }
      return address;
    } catch (err) {
      console.warn('Wallet connection skipped/failed:', err);
      return null;
    }
  };

  // Login & Registration Methods (Firebase Auth + Firestore Profile)
  const loginUser = async (email: string, password?: string): Promise<User | null> => {
    const cleanEmail = email.trim().toLowerCase();
    if (password) {
      try {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      } catch (err) {
        console.warn('Firebase Auth signIn note (falling back to seeded profile check if demo):', err);
      }
    }
    const found = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (found) {
      setCurrentUser(found);
      return found;
    }
    return null;
  };

  const loginWithGoogle = async (): Promise<User | null> => {
    const result = await signInWithPopup(auth, googleProvider);
    const email = result.user.email;
    if (!email) return null;

    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      setCurrentUser(existing);
      return existing;
    }

    return registerUser({
      id: result.user.uid,
      name: result.user.displayName || 'Google User',
      email,
      role: 'PUBLIC_VERIFIER',
      avatarUrl: result.user.photoURL || undefined,
    });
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

    let authUid = data.id || auth.currentUser?.uid;
    if (data.email && data.password) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
        authUid = cred.user.uid;
      } catch (err) {
        console.warn('Firebase Auth createUser note:', err);
      }
    }

    const userId = authUid || `user_${Date.now()}`;
    const newUser: User = {
      id: userId,
      name: data.name || 'New Registered User',
      email: data.email || `user_${Date.now()}@certichain.io`,
      role,
      accountStatus,
      walletAddress: data.walletAddress || connectedWallet || generateEthereumWalletAddress(),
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
      avatarUrl: data.avatarUrl,
      isAuthorized: accountStatus === 'APPROVED',
      weeklyVerificationCount: role === 'PUBLIC_VERIFIER' ? 0 : undefined,
      createdAt: new Date().toISOString(),
    };

    // If registering an institution, also add an Institution record for voting with ECDSA public key
    if (role === 'INSTITUTION') {
      const instId = `inst_${Date.now()}`;
      newUser.institutionId = instId;
      let publicKeyJwk: string | undefined;
      try {
        const kp = await generateInstitutionKeyPair();
        publicKeyJwk = kp.publicKeyJwk;
        localStorage.setItem(`certichain_privkey_${instId}`, kp.privateKeyJwk);
      } catch {
        // SubtleCrypto unavailable in non-secure context
      }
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
        publicKey: publicKeyJwk,
        createdByUserId: userId,
      };
      setInstitutions(prev => [newInst, ...prev]);
      await upsertDocument(COLLECTIONS.INSTITUTIONS, newInst);
    }

    setUsers(prev => [newUser, ...prev]);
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
    setAuditLogs(prev => [audit, ...prev]);
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);

    return newUser;
  };

  const logoutUser = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore if not signed into Firebase Auth
    }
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

    setUsers(prev => prev.map(u => u.id === studentUserId ? { ...u, accountStatus: 'APPROVED', isAuthorized: true } : u));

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
    setUsers(prev => prev.map(u => u.id === studentUserId ? { ...u, accountStatus: 'REJECTED', isAuthorized: false } : u));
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
    
    // IEEE Access 2025 Section III-B: Unanimous 100% approval required; any AGAINST vote rejects
    let newStatus = inst.status;
    const activeInstCount = Math.max(1, institutions.filter(i => i.status === 'VERIFIED').length);
    if (votesAgainst > 0) {
      newStatus = 'REJECTED';
      if (inst.createdByUserId) {
        await updateDocument(COLLECTIONS.USERS, inst.createdByUserId, {
          accountStatus: 'REJECTED',
          isAuthorized: false,
        });
      }
    } else if (votesFor >= activeInstCount) {
      newStatus = 'VERIFIED';
      if (inst.createdByUserId) {
        await updateDocument(COLLECTIONS.USERS, inst.createdByUserId, {
          accountStatus: 'APPROVED',
          isAuthorized: true,
        });
      }
    }

    setInstitutions(prev => prev.map(i => i.id === institutionId ? {
      ...i,
      votesFor,
      votesAgainst,
      votedBy: updatedVotedBy,
      status: newStatus,
    } : i));

    if (newStatus === 'VERIFIED' && inst.createdByUserId) {
      setUsers(prev => prev.map(u => u.id === inst.createdByUserId ? { ...u, accountStatus: 'APPROVED', isAuthorized: true } : u));
    } else if (newStatus === 'REJECTED' && inst.createdByUserId) {
      setUsers(prev => prev.map(u => u.id === inst.createdByUserId ? { ...u, accountStatus: 'REJECTED', isAuthorized: false } : u));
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

    setInstitutions(prev => prev.map(i => i.id === institutionId ? { ...i, status: 'VERIFIED', votesFor: i.totalVoters } : i));
    if (inst.createdByUserId) {
      setUsers(prev => prev.map(u => u.id === inst.createdByUserId ? { ...u, accountStatus: 'APPROVED', isAuthorized: true } : u));
    }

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
    setUsers(prev => prev.map(u => u.id === companyUserId ? { ...u, accountStatus: 'APPROVED', isAuthorized: true } : u));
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
    setAuditLogs(prev => [audit, ...prev]);
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  const rejectCompanyByAdmin = async (companyUserId: string) => {
    setUsers(prev => prev.map(u => u.id === companyUserId ? { ...u, accountStatus: 'REJECTED', isAuthorized: false } : u));
    await updateDocument(COLLECTIONS.USERS, companyUserId, {
      accountStatus: 'REJECTED',
      isAuthorized: false,
    });

    const audit: AuditLog = {
      id: `audit_${Date.now()}`,
      actor: 'CertiChain Global Admin',
      role: 'ADMIN',
      action: 'ADMIN_REJECT_COMPANY_VERIFIER',
      details: `Rejected company verifier account ${companyUserId}.`,
      timestamp: new Date().toISOString(),
      category: 'GOVERNANCE',
    };
    setAuditLogs(prev => [audit, ...prev]);
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  // Issue Certificate (Real SHA-256, IPFS Pinning, ECDSA Signing, & Optional Sepolia Smart Contract)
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
    const uniqueSuffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const refKey = `REF${uniqueSuffix.toUpperCase()}`;
    const instId = currentUser?.institutionId || 'inst_pbrvits';
    const instName = currentUser?.institutionName || 'PBR Visvodaya Institute of Technology & Science';
    const rawDataString = `${certData.studentName}|${certData.registerNumber}|${certData.degree}|${certData.department}|${certData.cgpa}|${certData.issueDate}|${instName}`;
    
    const sha256Hash = await generateSHA256(rawDataString);
    const merkleRoot = await computeMerkleRoot([sha256Hash, ...certificates.slice(0, 3).map(c => c.sha256Hash)]);

    // Pin certificate metadata to IPFS (or deterministic SHA-256 CID fallback)
    let ipfsCid = generateIpfsCid(rawDataString);
    try {
      const pinRes = await pinCertificateToIpfs(
        { ...certData, institutionId: instId, institutionName: instName, sha256Hash, referenceKey: refKey },
        `${refKey}-${certData.registerNumber}`
      );
      ipfsCid = pinRes.cid;
    } catch {
      // Fallback already set
    }

    // Real cryptographic signing: prefer MetaMask ECDSA if connected, else institution WebCrypto ECDSA P-256
    let digitalSignature = '';
    let signatureAlgorithm: Certificate['signatureAlgorithm'] = 'ECDSA_P256_SHA256';
    let issuerPublicKey: string | undefined = institutions.find(i => i.id === instId)?.publicKey;

    if (isMetaMaskAvailable() && connectedWallet) {
      try {
        const signed = await signHashWithMetaMask(sha256Hash);
        digitalSignature = signed.signature;
        signatureAlgorithm = 'ECDSA_SECP256K1';
        issuerPublicKey = signed.signerAddress;
      } catch {
        // User cancelled MetaMask or unavailable; fall back to WebCrypto keypair
      }
    }

    if (!digitalSignature) {
      let privKey = localStorage.getItem(`certichain_privkey_${instId}`);
      if (!privKey) {
        const kp = await generateInstitutionKeyPair();
        privKey = kp.privateKeyJwk;
        issuerPublicKey = kp.publicKeyJwk;
        localStorage.setItem(`certichain_privkey_${instId}`, privKey);
        await updateDocument(COLLECTIONS.INSTITUTIONS, instId, { publicKey: kp.publicKeyJwk });
      }
      digitalSignature = await signHashWithPrivateKey(sha256Hash, privKey);
    }

    // Find student ID if matching student register number exists
    const matchingStudent = users.find(u => u.registerNumber === certData.registerNumber || u.name.toLowerCase() === certData.studentName.toLowerCase());
    const studentWallet = certData.studentWallet || matchingStudent?.walletAddress || generateEthereumWalletAddress();

    // Anchor on Sepolia Smart Contract if VITE_CONTRACT_ADDRESS & MetaMask are active
    let txHash = generateEthereumTxHash();
    let blockNum = 18492000 + certificates.length + 1;
    let gasUsed = 68420;
    let gasPriceGwei = 21.0;
    let isOnChainVerified = false;

    if (isContractConfigured() && isMetaMaskAvailable() && connectedWallet) {
      try {
        const receipt = await addCertificateOnChain({
          sha256Hash,
          ipfsCid,
          studentWallet,
          signature: digitalSignature,
        });
        txHash = receipt.txHash;
        blockNum = receipt.blockNumber;
        gasUsed = receipt.gasUsed;
        gasPriceGwei = receipt.gasPriceGwei;
        isOnChainVerified = true;
      } catch (err) {
        console.warn('Sepolia on-chain addCertificate skipped/failed, recording in Firestore:', err);
      }
    }

    const newCert: Certificate = {
      id: `cert_${uniqueSuffix}`,
      referenceKey: refKey,
      studentId: matchingStudent?.id || 'user_student_1',
      studentName: certData.studentName,
      registerNumber: certData.registerNumber,
      studentWallet,
      institutionId: instId,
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
      gasSpentGwei: Math.round(gasUsed * gasPriceGwei),
      status: 'VERIFIED',
      verificationCount: 0,
      digitalSignature,
      issuerPublicKey,
      signatureAlgorithm,
      isOnChainVerified,
    };

    bloomFilter.add(refKey);
    bloomFilter.add(sha256Hash);
    bloomFilter.add(ipfsCid);
    bloomFilter.add(certData.registerNumber);

    setCertificates(prev => [newCert, ...prev]);
    await upsertDocument(COLLECTIONS.CERTIFICATES, newCert);

    // Record Blockchain Transaction
    const newTx: BlockchainTransaction = {
      txHash,
      blockNumber: blockNum,
      from: connectedWallet || currentUser?.walletAddress || '0xInstitutionWallet',
      to: '0xCertiChainCertificateRegistryContractAddress001',
      contractMethod: 'addCertificate(bytes32 sha256Hash, string ipfsCid, address studentWallet, bytes signature)',
      gasUsed,
      gasPriceGwei,
      timestamp: new Date().toISOString(),
      status: 'CONFIRMED',
      payloadSummary: `Minted ${certData.degree} for ${certData.studentName} (${certData.registerNumber})`,
    };
    setTransactions(prev => [newTx, ...prev]);
    await upsertDocument(COLLECTIONS.TRANSACTIONS, newTx);

    // Record Audit Log
    const audit: AuditLog = {
      id: `audit_${uniqueSuffix}`,
      actor: instName,
      role: 'INSTITUTION',
      action: 'MINT_CERTIFICATE',
      details: `Minted ${certData.certificateType} (Ref: ${refKey}) for ${certData.studentName}. Hash: ${sha256Hash.slice(0, 12)}...`,
      timestamp: new Date().toISOString(),
      txHash,
      category: 'ISSUANCE',
    };
    setAuditLogs(prev => [audit, ...prev]);
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);

    return newCert;
  };

  const revokeCertificate = async (certificateId: string, reason: string) => {
    setCertificates(prev => prev.map(c => c.id === certificateId ? { ...c, status: 'REVOKED', revocationReason: reason } : c));
    await updateDocument(COLLECTIONS.CERTIFICATES, certificateId, {
      status: 'REVOKED',
      revocationReason: reason,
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
    setAuditLogs(prev => [audit, ...prev]);
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, audit);
  };

  // IEEE Access 2025 Section III-F: Student Request for Defective Certificate Correction
  const requestCertificateCorrection = async (params: {
    certificateId: string;
    reason: string;
    requestedChanges: CorrectionRequest['requestedChanges'];
  }): Promise<CorrectionRequest> => {
    const cert = certificates.find(c => c.id === params.certificateId);
    if (!cert) throw new Error('Certificate not found');

    const reqDoc: CorrectionRequest = {
      id: `corr_${Date.now()}`,
      certificateId: cert.id,
      referenceKey: cert.referenceKey,
      studentId: currentUser?.id || cert.studentId || 'user_student_1',
      studentName: cert.studentName,
      registerNumber: cert.registerNumber,
      institutionId: cert.institutionId,
      reason: params.reason,
      requestedChanges: params.requestedChanges,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    setCorrectionRequests(prev => [reqDoc, ...prev]);
    await upsertDocument(COLLECTIONS.CORRECTION_REQUESTS, reqDoc);

    await upsertDocument(COLLECTIONS.AUDIT_LOGS, {
      id: `audit_${Date.now()}`,
      actor: currentUser?.name || cert.studentName,
      role: 'STUDENT',
      action: 'REQUEST_CERTIFICATE_CORRECTION',
      details: `Requested correction for ${cert.referenceKey}: ${params.reason}`,
      timestamp: new Date().toISOString(),
      category: 'ISSUANCE',
    } as AuditLog);

    return reqDoc;
  };

  // IEEE Access 2025 Section III-F: Institute verifies old cert in Bloom Filter & Chain, marks defective, issues replacement
  const correctDefectiveCertificate = async (
    requestId: string,
    updatedData?: Partial<Certificate>
  ): Promise<Certificate | null> => {
    const reqDoc = correctionRequests.find(r => r.id === requestId);
    if (!reqDoc) return null;

    const oldCert = certificates.find(c => c.id === reqDoc.certificateId);
    if (!oldCert || !bloomFilter.mayContain(oldCert.referenceKey)) {
      throw new Error('Old certificate not found in Bloom Filter or blockchain ledger.');
    }

    const newCert = await issueCertificate({
      studentName: updatedData?.studentName || reqDoc.requestedChanges.studentName || oldCert.studentName,
      registerNumber: oldCert.registerNumber,
      degree: updatedData?.degree || reqDoc.requestedChanges.degree || oldCert.degree,
      department: updatedData?.department || reqDoc.requestedChanges.department || oldCert.department,
      cgpa: updatedData?.cgpa || reqDoc.requestedChanges.cgpa || oldCert.cgpa,
      issueDate: updatedData?.issueDate || reqDoc.requestedChanges.issueDate || oldCert.issueDate,
      expirationDate: oldCert.expirationDate,
      certificateType: oldCert.certificateType,
      studentWallet: oldCert.studentWallet,
    });

    setCertificates(prev => prev.map(c => {
      if (c.id === newCert.id) return { ...c, replacesCertificateId: oldCert.id };
      if (c.id === oldCert.id) return { ...c, status: 'REVOKED', replacedByCertificateId: newCert.id, revocationReason: `Defective certificate corrected: ${reqDoc.reason}` };
      return c;
    }));
    setCorrectionRequests(prev => prev.map(r => r.id === requestId ? {
      ...r,
      status: 'APPROVED',
      resolvedAt: new Date().toISOString(),
      replacementCertificateId: newCert.id,
      replacementReferenceKey: newCert.referenceKey,
    } : r));

    await updateDocument(COLLECTIONS.CERTIFICATES, newCert.id, {
      replacesCertificateId: oldCert.id,
    });

    await updateDocument(COLLECTIONS.CERTIFICATES, oldCert.id, {
      status: 'REVOKED',
      replacedByCertificateId: newCert.id,
      revocationReason: `Defective certificate corrected: ${reqDoc.reason}`,
    });

    await updateDocument(COLLECTIONS.CORRECTION_REQUESTS, requestId, {
      status: 'APPROVED',
      resolvedAt: new Date().toISOString(),
      replacementCertificateId: newCert.id,
      replacementReferenceKey: newCert.referenceKey,
    });

    await upsertDocument(COLLECTIONS.NOTIFICATIONS, {
      id: `notif_${Date.now()}`,
      title: 'Certificate Correction Completed',
      message: `Your defective certificate (${oldCert.referenceKey}) was marked invalid and replaced with ${newCert.referenceKey}.`,
      type: 'SUCCESS',
      timestamp: new Date().toISOString(),
      read: false,
    } as NotificationItem);

    return newCert;
  };

  const rejectCertificateCorrection = async (requestId: string, reason: string) => {
    setCorrectionRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'REJECTED', resolvedAt: new Date().toISOString() } : r));
    await updateDocument(COLLECTIONS.CORRECTION_REQUESTS, requestId, {
      status: 'REJECTED',
      resolvedAt: new Date().toISOString(),
    });
    await upsertDocument(COLLECTIONS.AUDIT_LOGS, {
      id: `audit_${Date.now()}`,
      actor: currentUser?.name || 'Institution Admin',
      role: 'INSTITUTION',
      action: 'REJECT_CERTIFICATE_CORRECTION',
      details: `Rejected correction request ${requestId}. Reason: ${reason}`,
      timestamp: new Date().toISOString(),
      category: 'ISSUANCE',
    } as AuditLog);
  };

  // Verify Certificate with Server-Side Guest Rate Limit & Bloom Filter O(1) Short-Circuit
  const verifyCertificateKeyOrHash = async (queryStr: string) => {
    const q = queryStr.trim();
    
    // Enforce 1-cert-per-week limit for unauthenticated guests AND PUBLIC_VERIFIER accounts
    if (!currentUser || currentUser.role === 'PUBLIC_VERIFIER') {
      try {
        const rateResp = await fetch('/api/verify/check-rate-limit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guestId: currentUser?.id || 'anon_guest' }),
        });
        if (rateResp.status === 429) {
          const rateData = await rateResp.json();
          const dummyLog: VerificationLog = {
            id: `vlog_${Date.now()}`,
            certificateId: 'LIMIT_EXCEEDED',
            referenceKey: q,
            verifierName: currentUser?.name || 'Public Guest Verifier',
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
            limitMessage: rateData.message,
          };
        }
      } catch {
        // If server rate-limit endpoint is unreachable, fall back to Firestore check for logged-in PUBLIC_VERIFIER
      }

      if (currentUser?.role === 'PUBLIC_VERIFIER') {
        const now = new Date();
        const lastTime = currentUser.lastVerificationTimestamp ? new Date(currentUser.lastVerificationTimestamp) : null;
        let count = currentUser.weeklyVerificationCount || 0;
        if (lastTime && (now.getTime() - lastTime.getTime()) > 7 * 24 * 60 * 60 * 1000) {
          count = 0;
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
        await updateDocument(COLLECTIONS.USERS, currentUser.id, {
          weeklyVerificationCount: count + 1,
          lastVerificationTimestamp: now.toISOString(),
        });
      }
    }

    // Step 5 of Seminar/Paper: Check 1 MB Bloom Filter FIRST in O(1)
    const bloomHit = bloomFilter.mayContain(q);
    if (!bloomHit) {
      // Short-circuit: guaranteed NOT in blockchain/registry — return INVALID immediately
      const missLog: VerificationLog = {
        id: `vlog_${Date.now()}`,
        certificateId: 'UNREGISTERED',
        referenceKey: q,
        verifierName: currentUser?.name || 'Public Guest Verifier',
        verifierRole: currentUser?.role || 'PUBLIC_VERIFIER',
        timestamp: new Date().toISOString(),
        status: 'NOT_FOUND',
        method: 'BLOOM_FILTER_O1',
        gasCostEth: 0,
      };
      await upsertDocument(COLLECTIONS.VERIFICATION_LOGS, missLog);
      return {
        found: false,
        bloomFilterHit: false,
        log: missLog,
        publicLimitReached: false,
      };
    }

    // Step 6: Bloom Filter positive -> perform exact lookup on ledger / smart contract
    const foundCert = certificates.find(c => 
      c.referenceKey.toLowerCase() === q.toLowerCase() ||
      c.sha256Hash.toLowerCase() === q.toLowerCase() ||
      c.ipfsCid.toLowerCase() === q.toLowerCase() ||
      c.registerNumber.toLowerCase() === q.toLowerCase() ||
      c.id.toLowerCase() === q.toLowerCase()
    );

    let onChainValid = true;
    if (foundCert && isContractConfigured()) {
      const chainRes = await verifyCertificateOnChain(foundCert.sha256Hash);
      if (chainRes && chainRes.issuedAt > 0) {
        onChainValid = chainRes.isValid && !chainRes.isDefective;
      }
    }

    const isMatch = Boolean(foundCert && foundCert.status === 'VERIFIED' && onChainValid);

    const vlog: VerificationLog = {
      id: `vlog_${Date.now()}`,
      certificateId: foundCert ? foundCert.id : 'UNREGISTERED',
      referenceKey: foundCert ? foundCert.referenceKey : q,
      verifierName: currentUser?.name || 'Public Guest Verifier',
      verifierRole: currentUser?.role || 'PUBLIC_VERIFIER',
      timestamp: new Date().toISOString(),
      status: isMatch ? 'VALID_MATCH' : (foundCert?.status === 'REVOKED' ? 'REVOKED' : 'NOT_FOUND'),
      method: 'BLOCKCHAIN_MASTER_LOOKUP',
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

    setApplications(prev => [newApp, ...prev]);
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

    setApplications(prev => prev.map(a => a.id === appId ? {
      ...a,
      status: isValid ? 'VERIFIED' : 'REJECTED',
      verificationResult: isValid ? 'VALID CERTIFICATE' : 'TAMPERED',
      notes: isValid ? `Verified SHA-256 match on block #${cert.blockNumber}` : 'Certificate hash mismatch or revoked',
    } : a));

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

  // Real Gemini AI Fraud Detection Scanner (/api/ai/fraud-detect)
  const runAiFraudCheck = async (params: {
    imageBase64?: string;
    mimeType?: string;
    certificateText?: string;
    expectedRecord?: any;
  }): Promise<FraudAnalysisResult> => {
    try {
      const resp = await fetch('/api/ai/fraud-detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!resp.ok) {
        const errBody = await resp.json().catch(() => ({}));
        throw new Error(errBody.details || errBody.error || `HTTP ${resp.status}`);
      }

      return await resp.json();
    } catch (error: any) {
      return {
        fraudProbability: 50,
        verdict: 'SUSPICIOUS',
        confidenceScore: 0,
        findings: [
          `Real-time Gemini AI service unavailable: ${error.message || 'Check GEMINI_API_KEY in .env'}`,
          'Perform manual SHA-256 and on-chain signature verification.',
        ],
        visualAnomaliesDetected: false,
        summary: `AI analysis could not complete (${error.message || 'API error'}).`,
      };
    }
  };

  // Real Gemini Vision OCR Extractor (/api/ai/ocr)
  const runAiOcr = async (imageBase64: string, mimeType?: string) => {
    const resp = await fetch('/api/ai/ocr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, mimeType }),
    });
    if (!resp.ok) {
      const errBody = await resp.json().catch(() => ({}));
      throw new Error(errBody.details || errBody.error || 'OCR failed');
    }
    return resp.json();
  };

  // Real Gemini AI Multi-turn Chatbot Assistant (/api/ai/chat)
  const sendChatMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const nextMessages = [...chatMessages, userMsg];
    setChatMessages(nextMessages);

    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map(m => ({ sender: m.sender, content: m.text })),
          contextData: {
            currentUserRole: currentUser?.role || 'PUBLIC_VERIFIER',
            totalCertificates: certificates.length,
            verifiedInstitutions: institutions.filter(i => i.status === 'VERIFIED').map(i => i.name),
            pendingInstitutions: institutions.filter(i => i.status === 'PENDING').map(i => i.name),
            sampleCertificates: certificates.slice(0, 5).map(c => ({
              referenceKey: c.referenceKey,
              studentName: c.studentName,
              registerNumber: c.registerNumber,
              degree: c.degree,
              cgpa: c.cgpa,
              institutionName: c.institutionName,
              status: c.status,
              blockNumber: c.blockNumber,
            })),
          },
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.details || data.error || 'Chat request failed');
      }

      setChatMessages(prev => [
        ...prev,
        {
          id: `msg_ai_${Date.now()}`,
          sender: 'ai',
          text: data.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (error: any) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg_ai_${Date.now()}`,
          sender: 'ai',
          text: `⚠️ Unable to reach Gemini AI Assistant (${error.message}). Please ensure GEMINI_API_KEY is configured in .env.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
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
      loginWithGoogle,
      registerUser,
      logoutUser,
      setCurrentUserById,
      setCurrentUserRole,
      connectedWallet,
      connectWallet,
      isDbConnected,
      isSeedingDb,
      seedRealtimeDb,
      resetDemoPendingData,
      institutions,
      certificates,
      correctionRequests,
      verificationLogs,
      auditLogs,
      transactions,
      applications,
      notifications,
      chatMessages,
      bloomFilter,
      issueCertificate,
      revokeCertificate,
      requestCertificateCorrection,
      correctDefectiveCertificate,
      rejectCertificateCorrection,
      approveStudentByInstitute,
      rejectStudentByInstitute,
      voteOnInstitution,
      adminApproveInstitution,
      adminApproveCompany,
      approveCompanyByAdmin: adminApproveCompany,
      rejectCompanyByAdmin,
      verifyCertificateKeyOrHash,
      applyForJob,
      verifyCandidateApplication,
      runAiFraudCheck,
      runAiOcr,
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
