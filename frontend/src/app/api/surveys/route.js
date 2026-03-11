// GET  /api/surveys  — list surveys
// POST /api/surveys  — create survey (ASHA only)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, context, token) => {
    const snap = await getAdminDb().collection('surveys').orderBy('createdAt', 'desc').get();
    const surveys = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ surveys });
});

export const POST = withAuth(async (request, context, token) => {
    const { title, description, questions, targetArea, deadline } = await request.json();

    if (!title || !questions?.length) {
        return NextResponse.json({ error: 'title and questions[] are required' }, { status: 400 });
    }

    const survey = {
        createdBy: token.uid,
        title,
        description: description ?? null,
        questions,   // [{ id, text, type: 'radio'|'text'|'checkbox', options? }]
        targetArea: targetArea ?? null,
        deadline: deadline ?? null,
        isActive: true,
        createdAt: new Date().toISOString(),
    };

    const ref = await getAdminDb().collection('surveys').add(survey);
    return NextResponse.json({ id: ref.id, ...survey }, { status: 201 });
}, [ROLES.ASHA]);

