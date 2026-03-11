// GET /api/ai/predictions  — list recent predictions
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, context, token) => {
    const { searchParams } = new URL(request.url);
    const area = searchParams.get('area');
    const limit = parseInt(searchParams.get('limit') ?? '20');

    let query = getAdminDb().collection('predictions').orderBy('predictedAt', 'desc').limit(limit);
    if (area) query = query.where('area', '==', area);

    const snap = await query.get();
    const predictions = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ predictions, total: predictions.length });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

