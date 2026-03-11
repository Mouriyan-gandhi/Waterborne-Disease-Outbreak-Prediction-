// GET  /api/patients   — list hospital's patients
// POST /api/patients   — add a new patient
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, context, token) => {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') ?? '50');

    const snap = await adminDb
        .collection('patients')
        .where('hospitalId', '==', token.uid)
        .orderBy('admittedAt', 'desc')
        .limit(limit)
        .get();

    const patients = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ patients, total: patients.length });
}, [ROLES.HOSPITAL]);

export const POST = withAuth(async (request, context, token) => {
    const body = await request.json();
    const { name, age, gender, disease, riskLevel, contact, address } = body;

    if (!name || !disease || !riskLevel) {
        return NextResponse.json({ error: 'name, disease, and riskLevel are required' }, { status: 400 });
    }

    const patient = {
        hospitalId: token.uid,
        name,
        age: age ?? null,
        gender: gender ?? null,
        disease,
        riskLevel,
        contact: contact ?? null,
        address: address ?? null,
        status: 'admitted',
        admittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    const ref = await getAdminDb().collection('patients').add(patient);
    return NextResponse.json({ id: ref.id, ...patient }, { status: 201 });
}, [ROLES.HOSPITAL]);

