// POST /api/surveys/[surveyId]/respond  — submit survey response (CITIZEN)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const POST = withAuth(async (request, { params }, token) => {
    const { answers } = await request.json(); // [{ questionId, answer }]

    if (!answers?.length) {
        return NextResponse.json({ error: 'answers[] is required' }, { status: 400 });
    }

    // Prevent duplicate responses
    const existing = await adminDb
        .collection('surveyResponses')
        .where('surveyId', '==', params.surveyId)
        .where('userId', '==', token.uid)
        .get();

    if (!existing.empty) {
        return NextResponse.json({ error: 'You have already responded to this survey' }, { status: 409 });
    }

    const response = {
        surveyId: params.surveyId,
        userId: token.uid,
        answers,
        submittedAt: new Date().toISOString(),
    };

    const ref = await getAdminDb().collection('surveyResponses').add(response);
    return NextResponse.json({ id: ref.id, message: 'Response submitted' }, { status: 201 });
}, [ROLES.CITIZEN]);
