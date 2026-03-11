// GET /api/surveys/[surveyId]
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';

export const GET = withAuth(async (request, { params }) => {
    const doc = await getAdminDb().collection('surveys').doc(params.surveyId).get();
    if (!doc.exists) return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    return NextResponse.json({ survey: { id: doc.id, ...doc.data() } });
});
