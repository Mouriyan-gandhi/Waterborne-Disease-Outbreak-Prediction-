// GET /api/users/profile    — get own profile
// PUT /api/users/profile    — update own profile
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';

export const GET = withAuth(async (request, context, token) => {
    const doc = await getAdminDb().collection('users').doc(token.uid).get();
    if (!doc.exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ profile: doc.data() });
});

export const PUT = withAuth(async (request, context, token) => {
    const body = await request.json();
    // Only allow safe fields
    const allowed = ['name', 'phone', 'area', 'profilePictureUrl'];
    const updates = Object.fromEntries(
        Object.entries(body).filter(([k]) => allowed.includes(k))
    );
    updates.updatedAt = new Date().toISOString();

    await getAdminDb().collection('users').doc(token.uid).update(updates);
    return NextResponse.json({ message: 'Profile updated', updates });
});

