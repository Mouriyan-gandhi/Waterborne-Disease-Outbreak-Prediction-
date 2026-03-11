// GET /api/sensors/devices  — list registered IoT devices
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';

export const GET = withAuth(async (request, context, token) => {
    const snap = await getAdminDb().collection('devices').orderBy('registeredAt', 'desc').get();
    const devices = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ devices, total: devices.length });
});

