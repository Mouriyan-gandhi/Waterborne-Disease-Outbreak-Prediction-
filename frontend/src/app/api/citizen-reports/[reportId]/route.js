// PUT /api/citizen-reports/[reportId]  — update status (ASHA)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const PUT = withAuth(async (request, { params }, token) => {
    const { status, notes } = await request.json();
    if (!status) return NextResponse.json({ error: 'status is required' }, { status: 400 });

    const updates = { status, notes: notes ?? null, updatedAt: new Date().toISOString(), reviewedBy: token.uid };
    await getAdminDb().collection('citizenReports').doc(params.reportId).update(updates);
    return NextResponse.json({ message: 'Report status updated', updates });
}, [ROLES.ASHA, ROLES.HOSPITAL]);
