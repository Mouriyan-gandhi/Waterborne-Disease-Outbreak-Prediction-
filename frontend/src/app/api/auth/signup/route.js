// POST /api/auth/signup
// Creates a Firebase Auth user + Firestore user document with role
import { NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/lib/firebase/admin';
import { ROLES } from '@/lib/constants/roles';

export async function POST(request) {
    try {
        const { email, password, name, role, phone, area } = await request.json();

        if (!email || !password || !name || !ROLES[role?.toUpperCase()]) {
            return NextResponse.json({ error: 'email, password, name, and a valid role are required' }, { status: 400 });
        }

        // Create Firebase Auth user
        const userRecord = await getAdminAuth().createUser({ email, password, displayName: name });

        // Set custom claim so the role appears in the ID token
        await getAdminAuth().setCustomUserClaims(userRecord.uid, { role });

        // Persist profile to Firestore
        await getAdminDb().collection('users').doc(userRecord.uid).set({
            uid: userRecord.uid,
            email,
            name,
            role,
            phone: phone ?? null,
            area: area ?? null,
            createdAt: new Date().toISOString(),
        });

        return NextResponse.json({ userId: userRecord.uid, message: 'User created successfully' }, { status: 201 });
    } catch (err) {
        if (err.code === 'auth/email-already-exists') {
            return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
        }
        console.error('[signup]', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

