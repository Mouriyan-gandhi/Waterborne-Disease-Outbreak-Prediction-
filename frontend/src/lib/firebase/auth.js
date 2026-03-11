// Server-side auth helpers for API routes
import { getAdminAuth, getAdminDb } from './admin.js';
import { NextResponse } from 'next/server';

/**
 * Verify the Bearer token in the Authorization header.
 * Returns the decoded token or throws if invalid.
 */
export async function verifyToken(request) {
    const authHeader = request.headers.get('Authorization') ?? '';
    if (!authHeader.startsWith('Bearer ')) {
        throw new Error('Missing or malformed Authorization header');
    }
    const idToken = authHeader.slice(7);
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    return decoded; // { uid, email, role, ... }
}

/**
 * Wrap an API handler to require authentication.
 * Automatically returns 401 if the token is missing/invalid.
 *
 * @param {Function} handler  (request, context, decodedToken) => Response
 * @param {string[]} [allowedRoles]  optional role restriction
 */
export function withAuth(handler, allowedRoles = []) {
    return async (request, context) => {
        try {
            const decoded = await verifyToken(request);

            if (allowedRoles.length && !allowedRoles.includes(decoded.role)) {
                return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
            }

            return handler(request, context, decoded);
        } catch (err) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    };
}
