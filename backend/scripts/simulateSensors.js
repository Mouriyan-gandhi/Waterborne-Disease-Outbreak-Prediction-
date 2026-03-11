// backend/scripts/simulateSensors.js
// Pushes random sensor readings into Firestore every N seconds.
// Run: node backend/scripts/simulateSensors.js [interval_ms]

import admin from 'firebase-admin';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/.env.local') });

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
    });
}

const db = admin.firestore();
const AREAS = ['Koramangala', 'Indiranagar', 'Whitefield', 'Jayanagar', 'Hebbal'];
const DEVICES = ['DEVICE_001', 'DEVICE_002', 'DEVICE_003'];
const TYPES = [
    { type: 'temperature', unit: '°C', min: 20, max: 42 },
    { type: 'pm2.5', unit: 'µg/m³', min: 5, max: 200 },
    { type: 'water_quality_index', unit: 'WQI', min: 0, max: 100 },
    { type: 'humidity', unit: '%', min: 30, max: 100 },
];

const rand = (min, max) => Math.round(Math.random() * (max - min) + min);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const score = (v, min, max) => Math.round(((v - min) / (max - min)) * 100);

const INTERVAL = parseInt(process.argv[2] ?? '5000');

async function pushReading() {
    const sensor = pick(TYPES);
    const value = rand(sensor.min, sensor.max);
    const riskScore = score(value, sensor.min, sensor.max);
    let riskLevel = 'LOW';
    if (riskScore > 75) riskLevel = 'CRITICAL';
    else if (riskScore > 50) riskLevel = 'HIGH';
    else if (riskScore > 25) riskLevel = 'MEDIUM';

    const reading = {
        deviceId: pick(DEVICES),
        area: pick(AREAS),
        type: sensor.type,
        value,
        unit: sensor.unit,
        riskLevel,
        timestamp: new Date().toISOString(),
        ingestedBy: 'simulator',
    };

    await db.collection('sensorReadings').add(reading);
    console.log(`📡 [${reading.area}] ${reading.type}: ${value}${sensor.unit} → ${riskLevel}`);
}

console.log(`🚀 Sensor simulator running every ${INTERVAL}ms. Ctrl+C to stop.\n`);
setInterval(pushReading, INTERVAL);
pushReading();
