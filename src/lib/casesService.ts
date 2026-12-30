import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  Unsubscribe,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import {
  DatabaseCase,
  DatabaseEvent,
  DatabaseSource,
  CaseItem,
  AdminActivityItem,
  CorrectionItem,
} from '../types';
import { CASES } from '../data/cases';
import { DEMO_PUBLISHER } from '../utils/caseLabels';

// Transform Firestore DatabaseCase into the frontend CaseItem format
export function toCaseItem(dbCase: DatabaseCase, index: number): CaseItem {
  const events = dbCase.events || [];
  // Sort timeline events chronologically
  const sortedEvents = [...events].sort((a, b) => {
    if (!a.eventDate) return 1;
    if (!b.eventDate) return -1;
    return a.eventDate.localeCompare(b.eventDate);
  });

  const timelineEntries: [string, string | null][] = sortedEvents.map((ev) => [
    ev.stage,
    ev.eventDate,
  ]);

  // If no explicit timeline events, create initial reported entry
  if (timelineEntries.length === 0 && dbCase.incidentDate) {
    timelineEntries.push(['reported', dbCase.incidentDate]);
  }

  return {
    id: dbCase.id,
    n: index + 1,
    date: dbCase.incidentDate,
    prec: dbCase.datePrecision,
    district: dbCase.district,
    status: dbCase.legalStatus,
    ver: dbCase.verificationStatus,
    filed: dbCase.complaintDate,
    court: dbCase.courtName,
    verified: dbCase.lastVerifiedAt,
    tl: timelineEntries,
    titleBn: dbCase.titleBn,
    titleEn: dbCase.titleEn,
    sources: dbCase.sources,
    raw: dbCase,
  };
}

// Subscribe in real-time to published cases for public website
export function subscribeToPublishedCases(
  callback: (cases: DatabaseCase[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const casesRef = collection(db, 'cases');
  const q = query(casesRef, where('publicationStatus', '==', 'published'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: DatabaseCase[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as DatabaseCase;
        items.push({
          ...data,
          docId: docSnap.id,
        });
      });
      callback(items);
    },
    (error) => {
      console.warn('Real-time published cases listener notice:', error.message);
      if (onError) onError(error);
    }
  );
}

// Subscribe to all cases for Admin Dashboard
export function subscribeToAllCases(
  callback: (cases: DatabaseCase[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!auth.currentUser) {
    callback([]);
    return () => {};
  }

  const casesRef = collection(db, 'cases');

  return onSnapshot(
    casesRef,
    (snapshot) => {
      const items: DatabaseCase[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as DatabaseCase;
        items.push({
          ...data,
          docId: docSnap.id,
        });
      });
      // Sort newest created first
      items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      callback(items);
    },
    (error) => {
      console.warn('All cases listener error:', error);
      if (onError) onError(error);
    }
  );
}

// Log administrative activity to Firestore
export async function logAdminActivity(
  action: string,
  targetType: string,
  targetId: string,
  details?: string
) {
  try {
    const userEmail = auth.currentUser?.email || 'admin';
    const activityId = `act-${Date.now()}`;
    const activityRef = doc(db, 'adminActivity', activityId);

    const payload: AdminActivityItem = {
      id: activityId,
      action,
      targetType,
      targetId,
      userEmail,
      timestamp: new Date().toISOString(),
      details,
    };

    await setDoc(activityRef, payload);
  } catch (err) {
    console.warn('Could not write admin activity log:', err);
  }
}

// Create or update a case in Firestore
export async function saveCase(
  caseData: Partial<DatabaseCase> & { id: string }
): Promise<void> {
  const docRef = doc(db, 'cases', caseData.id);
  const userEmail = auth.currentUser?.email || 'authorized-admin';
  const now = new Date().toISOString();

  const payload: DatabaseCase = {
    id: caseData.id,
    titleBn: caseData.titleBn || 'শিরোনামহীন মামলা',
    titleEn: caseData.titleEn || 'Untitled Case',
    incidentDate: caseData.incidentDate || null,
    datePrecision: caseData.datePrecision || 'day',
    dateExplanation: caseData.dateExplanation || '',
    complaintDate: caseData.complaintDate || null,
    district: caseData.district || 'dhaka',
    locationDetails: caseData.locationDetails || '',
    courtName: caseData.courtName || null,
    legalStatus: caseData.legalStatus || 'investigation',
    verificationStatus: caseData.verificationStatus || 'partial',
    lastVerifiedAt: caseData.lastVerifiedAt || now.split('T')[0],
    publicationStatus: caseData.publicationStatus || 'draft',
    internalNotes: caseData.internalNotes || '',
    sourceUrls: caseData.sourceUrls || [],
    createdAt: caseData.createdAt || now,
    updatedAt: now,
    updatedBy: userEmail,
    events: caseData.events || [],
    sources: caseData.sources || [],
  };

  try {
    await setDoc(docRef, payload, { merge: true });
    await logAdminActivity(
      caseData.createdAt ? 'UPDATE_CASE' : 'CREATE_CASE',
      'case',
      caseData.id,
      `Saved case ${caseData.id} (${payload.publicationStatus})`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cases/${caseData.id}`);
  }
}

// Delete a case
export async function deleteCaseRecord(caseId: string): Promise<void> {
  try {
    const docRef = doc(db, 'cases', caseId);
    await deleteDoc(docRef);
    await logAdminActivity('DELETE_CASE', 'case', caseId, `Deleted case ${caseId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cases/${caseId}`);
  }
}

// Add the fictional sample cases as drafts, under DEMO- ids so real cases are never overwritten
export async function seedInitialDatabase(): Promise<number> {
  let seeded = 0;
  for (const c of CASES) {
    const caseId = `DEMO-${String(c.n).padStart(4, '0')}`;
    const now = new Date().toISOString();

    const events: DatabaseEvent[] = c.tl.map(([stage, date], idx) => ({
      id: `ev-${idx + 1}`,
      caseId,
      stage: stage as any,
      eventDate: date,
      titleBn: stage === 'reported' ? 'ঘটনা রিপোর্ট' : stage === 'filed' ? 'মামলা দায়ের' : stage === 'investigation' ? 'তদন্ত কার্যক্রম' : stage === 'trial' ? 'বিচার শুরু' : 'রায় ঘোষণা',
      titleEn: stage === 'reported' ? 'Incident Reported' : stage === 'filed' ? 'Complaint Filed' : stage === 'investigation' ? 'Investigation' : stage === 'trial' ? 'Trial Started' : 'Judgment Delivered',
      verificationStatus: c.ver,
      visibility: 'public',
      createdAt: now,
    }));

    const initialCase: DatabaseCase = {
      id: caseId,
      titleBn: `ডেমো কেস #${c.n}`,
      titleEn: `Demo Case #${c.n}`,
      incidentDate: c.date,
      datePrecision: c.prec,
      dateExplanation: c.prec === 'month' ? 'Approximate month only recorded in public filings.' : '',
      complaintDate: c.filed,
      district: c.district,
      courtName: c.court === 'demoCourt1' ? 'Demo Sessions Court (fictional)' : c.court === 'demoCourt2' ? 'Demo Tribunal (fictional)' : c.court === 'demoCourt3' ? 'Demo High Court Division (fictional)' : null,
      legalStatus: c.status,
      verificationStatus: c.ver,
      lastVerifiedAt: c.verified || '2026-10-01',
      publicationStatus: 'draft',
      internalNotes: 'Fictional demo data. Do not publish as a real case.',
      createdAt: now,
      updatedAt: now,
      updatedBy: 'system-initialization',
      events,
      sources: [
        {
          id: 'src-1',
          caseId,
          publisher: DEMO_PUBLISHER,
          url: '',
          sourceType: 'other',
          publicationDate: c.date,
          dateAccessed: '2026-10-01',
          verificationStatus: c.ver,
          notes: 'Fictional sample, not a real source.',
        },
      ],
    };

    await setDoc(doc(db, 'cases', caseId), initialCase);
    seeded++;
  }

  await logAdminActivity('SEED_DATABASE', 'system', 'all', `Seeded ${seeded} fictional demo cases as drafts.`);
  return seeded;
}

// Submit a correction request
export async function submitCorrection(
  caseId: string | null,
  message: string,
  contactEmail: string | null
): Promise<void> {
  const reqId = `CR-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const reqRef = doc(db, 'correctionRequests', reqId);
  const payload: CorrectionItem = {
    id: reqId,
    caseId,
    message,
    contactEmail,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  try {
    // Firestore writes never settle while offline, so give up waiting after 15s
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Submission timed out')), 15000);
    });
    await Promise.race([setDoc(reqRef, payload), timeout]).finally(() =>
      clearTimeout(timer)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `correctionRequests/${reqId}`);
  }
}

// Subscribe to correction requests for the admin review queue
export function subscribeToCorrections(
  callback: (items: CorrectionItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'correctionRequests'),
    (snapshot) => {
      const items = snapshot.docs.map(
        (docSnap) => ({ ...docSnap.data(), id: docSnap.id }) as CorrectionItem
      );
      items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      callback(items);
    },
    (error) => {
      console.warn('Corrections listener error:', error);
      if (onError) onError(error);
    }
  );
}

// Update the review status of a correction request
export async function updateCorrectionStatus(
  id: string,
  status: CorrectionItem['status']
): Promise<void> {
  try {
    await updateDoc(doc(db, 'correctionRequests', id), { status });
    await logAdminActivity('UPDATE_CORRECTION', 'correction', id, `Marked ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `correctionRequests/${id}`);
  }
}
