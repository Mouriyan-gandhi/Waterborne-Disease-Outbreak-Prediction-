// GET  /api/citizen-reports   — get own reports (CITIZEN)
// POST /api/citizen-reports   — submit new report (CITIZEN)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES, ALL_ROLES } from '@/lib/constants/roles';
import { REPORT_STATUS } from '@/lib/constants/reportTypes';

export const GET = withAuth(async (request, context, token) => {
    let query = getAdminDb().collection('citizenReports').orderBy('createdAt', 'desc');

    // Citizens only see their own; ASHA/HOSPITAL can see all
    if (token.role === ROLES.CITIZEN) {
        query = query.where('reportedBy', '==', token.uid);
    }

    const snap = await query.get();
    const reports = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ reports, total: reports.length });
}, ALL_ROLES);

export const POST = withAuth(async (request, context, token) => {
    const { type, description, location, imageUrl } = await request.json();
    if (!type || !description) {
        return NextResponse.json({ error: 'type and description are required' }, { status: 400 });
    }

    const report = {
        reportedBy: token.uid,
        type,
        description,
        location: location ?? null,
        imageUrl: imageUrl ?? null,
        status: REPORT_STATUS.PENDING,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    const ref = await getAdminDb().collection('citizenReports').add(report);
    return NextResponse.json({ id: ref.id, ...report }, { status: 201 });
}, [ROLES.CITIZEN]);

