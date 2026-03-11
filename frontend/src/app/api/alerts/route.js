// GET  /api/alerts  — list alerts
// POST /api/alerts  — create alert (ASHA / HOSPITAL)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, context, token) => {
    const { searchParams } = new URL(request.url);
    const area = searchParams.get('area');
    const limit = parseInt(searchParams.get('limit') ?? '50');

    let query = getAdminDb().collection('alerts').orderBy('createdAt', 'desc').limit(limit);
    if (area) query = query.where('area', '==', area);

    const snap = await query.get();
    const alerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ alerts, total: alerts.length });
});

export const POST = withAuth(async (request, context, token) => {
    const { title, description, area, riskLevel, disease } = await request.json();

    if (!title || !area || !riskLevel) {
        return NextResponse.json({ error: 'title, area, and riskLevel are required' }, { status: 400 });
    }

    const alert = {
        createdBy: token.uid,
        title,
        description: description ?? null,
        area,
        riskLevel,
        disease: disease ?? null,
        isActive: true,
        createdAt: new Date().toISOString(),
    };

    const ref = await getAdminDb().collection('alerts').add(alert);
    return NextResponse.json({ id: ref.id, ...alert }, { status: 201 });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

