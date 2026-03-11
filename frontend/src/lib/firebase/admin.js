// Firebase Admin SDK — server-side only (API routes)
// NEVER import this in client components!
import admin from 'firebase-admin';

/**
 * Lazily initialise Firebase Admin on first call.
 * Allows `next build` to succeed without runtime credentials.
 */
function parsePrivateKey(raw) {
    if (!raw) throw new Error('FIREBASE_PRIVATE_KEY is not set in .env.local');
    // dotenv may have already expanded \n → real newlines (double-quoted .env values),
    // or left them as the two-char literal sequence \n — handle both.
    const key = raw.includes('\\n')
        ? raw.replace(/\\n/g, '\n')   // literal \n  → newline
        : raw;                          // already real newlines (dotenv expanded)
    if (!key.includes('BEGIN PRIVATE KEY')) {
        throw new Error('FIREBASE_PRIVATE_KEY is malformed — missing header. Check .env.local');
    }
    return key;
}

function initAdmin() {
    if (admin.apps.length) return admin.apps[0];
    return admin.initializeApp({
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: parsePrivateKey(process.env.FIREBASE_PRIVATE_KEY),
        }),
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
}

export function getAdminAuth() { initAdmin(); return admin.auth(); }
export function getAdminDb() { initAdmin(); return admin.firestore(); }
export function getAdminStorage() { initAdmin(); return admin.storage(); }

export default admin;
