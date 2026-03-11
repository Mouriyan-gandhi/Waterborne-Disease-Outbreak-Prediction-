// GET /api/users/community  — ASHA: list citizens in the same area
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, context, token) => {
    // Get the ASHA worker's area
    const ashaDoc = await getAdminDb().collection('users').doc(token.uid).get();
    const { area } = ashaDoc.data() ?? {};

    let query = getAdminDb().collection('users').where('role', '==', ROLES.CITIZEN);
    if (area) query = query.where('area', '==', area);

    const snapshot = await query.get();
    const citizens = snapshot.docs.map(d => d.data());
    return NextResponse.json({ citizens, total: citizens.length });
}, [ROLES.ASHA]);

