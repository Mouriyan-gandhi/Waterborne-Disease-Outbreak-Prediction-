// GET /api/auth/me
// Returns the current user's Firestore profile
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';

export const GET = withAuth(async (request, context, token) => {
    const doc = await getAdminDb().collection('users').doc(token.uid).get();
    if (!doc.exists) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json({ user: doc.data() });
});

