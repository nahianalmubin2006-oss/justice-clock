import { Request, Response, NextFunction } from 'express';
import { createRemoteJWKSet, jwtVerify, JWTVerifyGetKey } from 'jose';
import firebaseConfig from '../../firebase-applet-config.json';

const MASTER_ADMIN_EMAIL = 'nahianalmubin2006@gmail.com';
const { projectId, firestoreDatabaseId } = firebaseConfig;

const googleKeys = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
  )
);

// Same rule as isAdmin() in firestore.rules: an admins/{uid} document grants access.
// Users may read their own admins document, so their token is enough for the lookup.
async function hasAdminDocument(uid: string, token: string): Promise<boolean> {
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/admins/${encodeURIComponent(uid)}`,
    { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) }
  );
  return res.ok;
}

/** Express middleware that only lets signed-in administrators through. */
export function createRequireAdmin(keys: JWTVerifyGetKey = googleKeys, isListedAdmin = hasAdminDocument) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) {
      return res.status(401).json({ success: false, error: 'Admin sign-in required.' });
    }

    let uid: string;
    let isMaster: boolean;
    try {
      const { payload } = await jwtVerify(token, keys, {
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
        algorithms: ['RS256'],
      });
      if (!payload.sub) throw new Error('Token has no subject');
      uid = payload.sub;
      isMaster = payload.email === MASTER_ADMIN_EMAIL && payload.email_verified === true;
    } catch {
      return res
        .status(401)
        .json({ success: false, error: 'Your sign-in could not be verified. Please sign in again.' });
    }

    try {
      if (isMaster || (await isListedAdmin(uid, token))) return next();
    } catch (err) {
      console.warn('Admin lookup failed:', err);
    }
    return res.status(403).json({ success: false, error: 'Administrator access required.' });
  };
}

export const requireAdmin = createRequireAdmin();
