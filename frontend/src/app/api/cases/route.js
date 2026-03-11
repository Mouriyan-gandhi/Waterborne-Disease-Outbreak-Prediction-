// GET  /api/cases   — list cases (ASHA sees their area, HOSPITAL sees all)
// POST /api/cases   — create a new disease case
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

const ALLOWED = [ROLES.ASHA, ROLES.HOSPITAL];

export const GET = withAuth(async (request, context, token) => {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') ?? '50');
    const status = searchParams.get('status');

    let query = getAdminDb().collection('cases').orderBy('createdAt', 'desc').limit(limit);

    if (token.role === ROLES.ASHA) {
        const userDoc = await getAdminDb().collection('users').doc(token.uid).get();
        const { area } = userDoc.data() ?? {};
        if (area) query = query.where('area', '==', area);
    }
    if (status) query = query.where('status', '==', status);

    const snap = await query.get();
    const cases = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ cases, total: cases.length });
}, ALLOWED);

export const POST = withAuth(async (request, context, token) => {
    const body = await request.json();
    const { patientId, disease, area, riskLevel, notes } = body;

    if (!disease || !area || !riskLevel) {
        return NextResponse.json({ error: 'disease, area, and riskLevel are required' }, { status: 400 });
    }

    const newCase = {
        reportedBy: token.uid,
        patientId: patientId ?? null,
        disease,
        area,
        riskLevel,
        notes: notes ?? null,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    const ref = await getAdminDb().collection('cases').add(newCase);
    return NextResponse.json({ id: ref.id, ...newCase }, { status: 201 });
}, ALLOWED);

