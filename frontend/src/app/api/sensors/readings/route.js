// GET  /api/sensors/readings   — query sensor readings
// POST /api/sensors/readings   — ingest a new reading
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { scoreToRiskLevel } from '@/lib/constants/riskLevels';

export const GET = withAuth(async (request, context, token) => {
    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get('deviceId');
    const limit = parseInt(searchParams.get('limit') ?? '100');

    let query = getAdminDb().collection('sensorReadings').orderBy('timestamp', 'desc').limit(limit);
    if (deviceId) query = query.where('deviceId', '==', deviceId);

    const snap = await query.get();
    const readings = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ readings, total: readings.length });
});

export const POST = withAuth(async (request, context, token) => {
    const body = await request.json();
    const { deviceId, area, type, value, unit } = body;

    if (!deviceId || !type || value === undefined) {
        return NextResponse.json({ error: 'deviceId, type, and value are required' }, { status: 400 });
    }

    const riskLevel = scoreToRiskLevel(Number(value));

    const reading = {
        deviceId,
        area: area ?? null,
        type,      // e.g. "temperature", "pm2.5", "water_quality_index"
        value: Number(value),
        unit: unit ?? null,
        riskLevel,
        timestamp: new Date().toISOString(),
        ingestedBy: token.uid,
    };

    const ref = await getAdminDb().collection('sensorReadings').add(reading);
    return NextResponse.json({ id: ref.id, ...reading }, { status: 201 });
});

