const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { logger } = require('firebase-functions');
const { db, adminAuth } = require('./utils/firebase');

// ── Trigger: new alert → notify all citizens in the area ──────────────────────
exports.onAlertCreated = onDocumentCreated('alerts/{alertId}', async (event) => {
    const alert = event.data.data();
    const alertId = event.params.alertId;
    logger.info(`New alert ${alertId} in ${alert.area}`);

    // Find users in the same area
    const usersSnap = await db.collection('users').where('area', '==', alert.area).get();
    const batch = db.batch();
    const sentAt = new Date().toISOString();

    usersSnap.docs.forEach(userDoc => {
        const ref = db.collection('notifications').doc();
        batch.set(ref, {
            recipientId: userDoc.id,
            senderId: 'system',
            type: 'alert',
            title: `⚠️ Health Alert: ${alert.title}`,
            message: alert.description ?? `Risk level ${alert.riskLevel} in your area`,
            data: { alertId },
            read: false,
            sentAt,
        });
    });

    await batch.commit();
    logger.info(`Sent ${usersSnap.size} notifications for alert ${alertId}`);
});

// ── Trigger: new case → notify ASHA in the same area ─────────────────────────
exports.onCaseReported = onDocumentCreated('cases/{caseId}', async (event) => {
    const caseData = event.data.data();
    const caseId = event.params.caseId;

    const ashaSnap = await db.collection('users')
        .where('role', '==', 'asha')
        .where('area', '==', caseData.area)
        .get();

    const batch = db.batch();
    const sentAt = new Date().toISOString();

    ashaSnap.docs.forEach(ashaDoc => {
        const ref = db.collection('notifications').doc();
        batch.set(ref, {
            recipientId: ashaDoc.id,
            senderId: 'system',
            type: 'case_update',
            title: `New case reported: ${caseData.disease}`,
            message: `Risk: ${caseData.riskLevel} | Area: ${caseData.area}`,
            data: { caseId },
            read: false,
            sentAt,
        });
    });

    await batch.commit();
});

// ── Scheduled: daily AI risk predictions per area ────────────────────────────
exports.scheduledPredictions = onSchedule('every 24 hours', async () => {
    const areasSnap = await db.collection('users').select('area').get();
    const areas = [...new Set(areasSnap.docs.map(d => d.data().area).filter(Boolean))];
    logger.info(`Running predictions for ${areas.length} areas`);

    for (const area of areas) {
        const [sensorsSnap, casesSnap] = await Promise.all([
            db.collection('sensorReadings').where('area', '==', area).orderBy('timestamp', 'desc').limit(20).get(),
            db.collection('cases').where('area', '==', area).where('status', '==', 'active').get(),
        ]);

        const sensorData = sensorsSnap.docs.map(d => d.data());
        const activeCases = casesSnap.size;
        const avgValue = sensorData.length
            ? sensorData.reduce((s, r) => s + (r.value ?? 0), 0) / sensorData.length : 0;
        const riskScore = Math.min(100, avgValue * 0.6 + activeCases * 5);

        let riskLevel = 'LOW';
        if (riskScore >= 75) riskLevel = 'CRITICAL';
        else if (riskScore >= 50) riskLevel = 'HIGH';
        else if (riskScore >= 25) riskLevel = 'MEDIUM';

        await db.collection('predictions').add({
            area, riskScore: Math.round(riskScore), riskLevel, activeCases,
            sensorSamples: sensorData.length, triggeredBy: 'scheduler',
            predictedAt: new Date().toISOString(),
        });

        // Auto-create alert if CRITICAL
        if (riskLevel === 'CRITICAL') {
            await db.collection('alerts').add({
                createdBy: 'system', title: `⚠️ Critical Risk Alert: ${area}`,
                description: `Automated prediction detected critical risk in ${area}.`,
                area, riskLevel, isActive: true, createdAt: new Date().toISOString(),
            });
        }
    }
});

// ── Trigger: new sensor reading → process anomaly ─────────────────────────────
exports.processReading = onDocumentCreated('sensorReadings/{readingId}', async (event) => {
    const reading = event.data.data();
    if (reading.riskLevel === 'CRITICAL') {
        logger.warn(`Critical sensor reading in ${reading.area}: ${reading.type}=${reading.value}`);
        await db.collection('alerts').add({
            createdBy: 'system',
            title: `Sensor Anomaly: ${reading.type} critical in ${reading.area}`,
            description: `${reading.type} reading of ${reading.value}${reading.unit ?? ''} exceeds safe threshold.`,
            area: reading.area ?? 'Unknown',
            riskLevel: 'CRITICAL',
            isActive: true,
            createdAt: new Date().toISOString(),
        });
    }
});
