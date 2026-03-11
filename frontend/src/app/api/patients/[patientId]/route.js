// GET    /api/patients/[patientId]
// PUT    /api/patients/[patientId]
// DELETE /api/patients/[patientId]
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

async function getPatientOrFail(patientId, hospitalId) {
    const doc = await getAdminDb().collection('patients').doc(patientId).get();
    if (!doc.exists) return null;
    if (doc.data().hospitalId !== hospitalId) return null; // ownership check
    return doc;
}

export const GET = withAuth(async (request, { params }, token) => {
    const doc = await getPatientOrFail(params.patientId, token.uid);
    if (!doc) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    return NextResponse.json({ patient: { id: doc.id, ...doc.data() } });
}, [ROLES.HOSPITAL]);

export const PUT = withAuth(async (request, { params }, token) => {
    const doc = await getPatientOrFail(params.patientId, token.uid);
    if (!doc) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });

    const body = await request.json();
    const allowed = ['name', 'age', 'gender', 'disease', 'riskLevel', 'contact', 'address', 'status'];
    const updates = Object.fromEntries(Object.entries(body).filter(([k]) => allowed.includes(k)));
    updates.updatedAt = new Date().toISOString();

    await doc.ref.update(updates);
    return NextResponse.json({ message: 'Patient updated', updates });
}, [ROLES.HOSPITAL]);

export const DELETE = withAuth(async (request, { params }, token) => {
    const doc = await getPatientOrFail(params.patientId, token.uid);
    if (!doc) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    await doc.ref.delete();
    return NextResponse.json({ message: 'Patient removed' });
}, [ROLES.HOSPITAL]);
