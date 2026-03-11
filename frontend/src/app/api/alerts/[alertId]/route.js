// GET /api/alerts/[alertId]
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';

export const GET = withAuth(async (request, { params }) => {
    const doc = await getAdminDb().collection('alerts').doc(params.alertId).get();
    if (!doc.exists) return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    return NextResponse.json({ alert: { id: doc.id, ...doc.data() } });
});
