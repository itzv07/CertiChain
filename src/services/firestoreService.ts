import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  onSnapshot, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  User, Institution, Certificate, VerificationLog, 
  AuditLog, BlockchainTransaction, CandidateApplication, NotificationItem 
} from '../types';
import { 
  INITIAL_USERS, INITIAL_INSTITUTIONS, INITIAL_CERTIFICATES, 
  INITIAL_VERIFICATION_LOGS, INITIAL_AUDIT_LOGS, 
  INITIAL_TRANSACTIONS, INITIAL_APPLICATIONS, INITIAL_NOTIFICATIONS 
} from '../mockData';

// Collection names
export const COLLECTIONS = {
  USERS: 'users',
  INSTITUTIONS: 'institutions',
  CERTIFICATES: 'certificates',
  CORRECTION_REQUESTS: 'correctionRequests',
  VERIFICATION_LOGS: 'verificationLogs',
  AUDIT_LOGS: 'auditLogs',
  TRANSACTIONS: 'transactions',
  APPLICATIONS: 'applications',
  NOTIFICATIONS: 'notifications',
};

// Auto Seed Firestore if collection is empty
export const seedFirestoreIfEmpty = async () => {
  try {
    const usersSnap = await getDocs(collection(db, COLLECTIONS.USERS));
    if (usersSnap.empty) {
      console.log('Seeding initial data into Firestore...');
      
      // Seed users
      for (const user of INITIAL_USERS) {
        await setDoc(doc(db, COLLECTIONS.USERS, user.id), user);
      }
      // Seed institutions
      for (const inst of INITIAL_INSTITUTIONS) {
        await setDoc(doc(db, COLLECTIONS.INSTITUTIONS, inst.id), inst);
      }
      // Seed certificates
      for (const cert of INITIAL_CERTIFICATES) {
        await setDoc(doc(db, COLLECTIONS.CERTIFICATES, cert.id), cert);
      }
      // Seed logs & transactions
      for (const vlog of INITIAL_VERIFICATION_LOGS) {
        await setDoc(doc(db, COLLECTIONS.VERIFICATION_LOGS, vlog.id), vlog);
      }
      for (const alog of INITIAL_AUDIT_LOGS) {
        await setDoc(doc(db, COLLECTIONS.AUDIT_LOGS, alog.id), alog);
      }
      for (const tx of INITIAL_TRANSACTIONS) {
        await setDoc(doc(db, COLLECTIONS.TRANSACTIONS, tx.txHash), tx);
      }
      for (const app of INITIAL_APPLICATIONS) {
        await setDoc(doc(db, COLLECTIONS.APPLICATIONS, app.id), app);
      }
      for (const notif of INITIAL_NOTIFICATIONS) {
        await setDoc(doc(db, COLLECTIONS.NOTIFICATIONS, notif.id), notif);
      }
      console.log('Firestore seeding complete!');
    }
  } catch (err) {
    console.warn('Firestore seeding check skipped or permission note:', err);
  }
};

// Generic Document Helpers
export const upsertDocument = async <T extends { id?: string; txHash?: string }>(
  collectionName: string, 
  data: T
) => {
  try {
    const docId = data.id || data.txHash || `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, { ...data, id: docId }, { merge: true });
    return docId;
  } catch (err) {
    console.warn(`upsertDocument error in ${collectionName}:`, err);
    return data.id || data.txHash || '';
  }
};

export const updateDocument = async (
  collectionName: string, 
  id: string, 
  data: Partial<any>
) => {
  try {
    const docRef = doc(db, collectionName, id);
    await updateDoc(docRef, data);
  } catch (err) {
    console.warn(`updateDocument error in ${collectionName}:`, err);
  }
};

export const deleteDocument = async (
  collectionName: string, 
  id: string
) => {
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  } catch (err) {
    console.warn(`deleteDocument error in ${collectionName}:`, err);
  }
};
