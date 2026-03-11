// GET /api/surveys/[surveyId]/results  — aggregated results (ASHA / HOSPITAL)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, { params }) => {
    const snap = await getAdminDb().collection('surveyResponses').where('surveyId', '==', params.surveyId).get();
    const responses = snap.docs.map(d => d.data());
    const total = responses.length;

    // Aggregate answers per question
    const aggregated = {};
    responses.forEach(({ answers }) => {
        answers.forEach(({ questionId, answer }) => {
            if (!aggregated[questionId]) aggregated[questionId] = {};
            const key = String(answer);
            aggregated[questionId][key] = (aggregated[questionId][key] ?? 0) + 1;
        });
    });

    return NextResponse.json({ surveyId: params.surveyId, total, aggregated });
}, [ROLES.ASHA, ROLES.HOSPITAL]);
