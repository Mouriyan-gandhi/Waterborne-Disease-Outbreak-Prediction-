// Firestore collection name constants — centralized to avoid typos
export const COLLECTIONS = {
    USERS: 'users',
    CASES: 'cases',
    PATIENTS: 'patients',
    ALERTS: 'alerts',
    SENSOR_READINGS: 'sensorReadings',
    DEVICES: 'devices',
    SURVEYS: 'surveys',
    SURVEY_RESPONSES: 'surveyResponses',
    ARTICLES: 'articles',
    CITIZEN_REPORTS: 'citizenReports',
    NOTIFICATIONS: 'notifications',
    PREDICTIONS: 'predictions',
};

/**
 * Serialize a Firestore DocumentSnapshot to a plain JSON-safe object.
 * Converts Timestamps → ISO strings, adds `id` field.
 */
export function serializeDoc(doc) {
    if (!doc.exists) return null;
    const data = doc.data();
    const out = { id: doc.id };
    for (const [key, val] of Object.entries(data)) {
        // Firestore Timestamp has .toDate()
        out[key] = val?.toDate ? val.toDate().toISOString() : val;
    }
    return out;
}

/**
 * Serialize a Firestore QuerySnapshot to an array.
 */
export function serializeSnap(snap) {
    return snap.docs.map(serializeDoc);
}

/**
 * Standard success JSON response shape.
 */
export function ok(data, status = 200) {
    const { NextResponse } = require('next/server');
    return NextResponse.json({ success: true, ...data }, { status });
}

/**
 * Standard error JSON response shape.
 */
export function err(message, status = 500) {
    const { NextResponse } = require('next/server');
    return NextResponse.json({ success: false, error: message }, { status });
}
