// GET    /api/cases/[caseId]   — get single case
// PUT    /api/cases/[caseId]   — update status/notes
// DELETE /api/cases/[caseId]   — delete (HOSPITAL only)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, { params }, token) => {
    const doc = await getAdminDb().collection('cases').doc(params.caseId).get();
    if (!doc.exists) return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    return NextResponse.json({ case: { id: doc.id, ...doc.data() } });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

export const PUT = withAuth(async (request, { params }, token) => {
    const body = await request.json();
    const allowed = ['status', 'notes', 'riskLevel'];
    const updates = Object.fromEntries(Object.entries(body).filter(([k]) => allowed.includes(k)));
    updates.updatedAt = new Date().toISOString();

    await getAdminDb().collection('cases').doc(params.caseId).update(updates);
    return NextResponse.json({ message: 'Case updated', updates });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

export const DELETE = withAuth(async (request, { params }, token) => {
    await getAdminDb().collection('cases').doc(params.caseId).delete();
    return NextResponse.json({ message: 'Case deleted' });
}, [ROLES.HOSPITAL]);
