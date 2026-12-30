import {
  collection,
  doc,
  getDocs,
  setDoc,
  getDoc,
  writeBatch,
  deleteField,
  limit,
  updateDoc,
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
      items.sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '') ||
        (b.incidentDate || '').localeCompare(a.incidentDate || '')
      );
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
  const now = new Date().toISOString();

  const payload: Omit<DatabaseCase, 'internalNotes'> = {
    id: caseData.id,
    titleBn: caseData.titleBn || 'শিরোনামহীন মামলা',
    titleEn: caseData.titleEn || 'Untitled Case',
    summaryEn: caseData.summaryEn || '',
    summaryBn: caseData.summaryBn || '',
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
    sourceUrls: caseData.sourceUrls || [],
    createdAt: caseData.createdAt || now,
    updatedAt: now,
    updatedBy: 'admin', // public field: the audit log records who made the change
    events: caseData.events || [],
    sources: caseData.sources || [],
  };

  try {
    const batch = writeBatch(db);
    // Published case documents are public, so notes live in their own admin-only collection
    batch.set(docRef, { ...payload, internalNotes: deleteField() }, { merge: true });
    if (caseData.internalNotes !== undefined) {
      batch.set(doc(db, 'caseNotes', caseData.id), { notes: caseData.internalNotes, updatedAt: now });
    }
    await batch.commit();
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

// Read a case's private notes, including notes still stored in the public document by older versions
export async function getCaseNotes(c: DatabaseCase): Promise<string> {
  const snap = await getDoc(doc(db, 'caseNotes', c.id));
  return snap.exists() ? snap.data().notes || '' : c.internalNotes || '';
}

// Move notes out of public case documents written by older versions
export async function moveNotesToPrivate(cases: DatabaseCase[]): Promise<number> {
  const exposed = cases.filter((c) => c.internalNotes !== undefined);
  const batch = writeBatch(db);
  for (const c of exposed) {
    if (c.internalNotes) {
      batch.set(doc(db, 'caseNotes', c.id), {
        notes: c.internalNotes,
        updatedAt: new Date().toISOString(),
      });
    }
    batch.update(doc(db, 'cases', c.docId || c.id), {
      internalNotes: deleteField(),
      updatedBy: 'admin',
    });
  }
  await batch.commit();
  await logAdminActivity('MOVE_NOTES', 'case', 'all', `Moved private notes for ${exposed.length} cases`);
  return exposed.length;
}

// Subscribe to the most recent admin activity
export function subscribeToAuditLog(
  callback: (items: AdminActivityItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'adminActivity'), orderBy('timestamp', 'desc'), limit(100)),
    (snapshot) => callback(snapshot.docs.map((d) => d.data() as AdminActivityItem)),
    (error) => {
      console.warn('Audit log listener error:', error);
      if (onError) onError(error);
    }
  );
}

// Delete a case
export async function deleteCaseRecord(caseId: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'cases', caseId));
    batch.delete(doc(db, 'caseNotes', caseId));
    await batch.commit();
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

// Add the researched cases as drafts. Cases that already exist are left untouched.
export async function importResearchedCases(existing: DatabaseCase[]): Promise<number> {
  const { buildResearchedDrafts } = await import('../data/researchedCases');
  const known = new Set(existing.flatMap((c) => [c.id, c.docId]));
  const drafts = buildResearchedDrafts().filter((c) => !known.has(c.id));
  if (drafts.length === 0) return 0;

  const batch = writeBatch(db);
  for (const c of drafts) batch.set(doc(db, 'cases', c.id), c);
  await batch.commit();
  await logAdminActivity('IMPORT_CASES', 'case', 'all', `Imported ${drafts.length} researched drafts`);
  return drafts.length;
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
