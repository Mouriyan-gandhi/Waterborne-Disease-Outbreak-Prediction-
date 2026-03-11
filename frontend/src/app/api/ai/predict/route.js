// POST /api/ai/predict  — trigger AI risk prediction for an area
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';
import { scoreToRiskLevel } from '@/lib/constants/riskLevels';

export const POST = withAuth(async (request, context, token) => {
    const { area, diseaseType } = await request.json();
    if (!area) return NextResponse.json({ error: 'area is required' }, { status: 400 });

    // Collect recent sensor readings + case counts for the area
    const [sensorsSnap, casesSnap] = await Promise.all([
        getAdminDb().collection('sensorReadings').where('area', '==', area).orderBy('timestamp', 'desc').limit(20).get(),
        getAdminDb().collection('cases').where('area', '==', area).where('status', '==', 'active').get(),
    ]);

    const sensorData = sensorsSnap.docs.map(d => d.data());
    const activeCases = casesSnap.size;

    // Simple heuristic (replace with real ML call when AI_SERVICE_URL is configured)
    const avgValue = sensorData.length
        ? sensorData.reduce((s, r) => s + (r.value ?? 0), 0) / sensorData.length
        : 0;
    const riskScore = Math.min(100, avgValue * 0.6 + activeCases * 5);
    const riskLevel = scoreToRiskLevel(riskScore);

    const prediction = {
        area,
        diseaseType: diseaseType ?? null,
        riskScore: Math.round(riskScore),
        riskLevel,
        activeCases,
        sensorSamples: sensorData.length,
        triggeredBy: token.uid,
        predictedAt: new Date().toISOString(),
    };

    // Optionally call external AI service
    if (process.env.AI_SERVICE_URL) {
        try {
            const res = await fetch(process.env.AI_SERVICE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.AI_API_KEY ?? '' },
                body: JSON.stringify({ area, sensorData, activeCases }),
            });
            if (res.ok) {
                const aiResult = await res.json();
                prediction.riskScore = aiResult.riskScore ?? prediction.riskScore;
                prediction.riskLevel = aiResult.riskLevel ?? prediction.riskLevel;
                prediction.aiResponse = aiResult;
            }
        } catch (e) {
            console.warn('[ai/predict] External AI call failed:', e.message);
        }
    }

    const ref = await getAdminDb().collection('predictions').add(prediction);
    return NextResponse.json({ id: ref.id, ...prediction }, { status: 201 });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

