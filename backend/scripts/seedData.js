// scripts/seedData.js
// Run with: node backend/scripts/seedData.js
// Requires: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in env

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

const auth = admin.auth();
const db = admin.firestore();

const AREAS = ['Koramangala', 'Indiranagar', 'Whitefield', 'Jayanagar', 'Hebbal'];

const USERS = [
    { email: 'citizen1@test.com', password: 'Test1234!', name: 'Priya Sharma', role: 'citizen', area: 'Koramangala', phone: '+919876543210' },
    { email: 'citizen2@test.com', password: 'Test1234!', name: 'Rahul Gupta', role: 'citizen', area: 'Indiranagar', phone: '+919876543211' },
    { email: 'asha1@test.com', password: 'Test1234!', name: 'Sunita Devi', role: 'asha', area: 'Koramangala', phone: '+919876543212' },
    { email: 'asha2@test.com', password: 'Test1234!', name: 'Meera Bai', role: 'asha', area: 'Indiranagar', phone: '+919876543213' },
    { email: 'hospital@test.com', password: 'Test1234!', name: 'City Hospital', role: 'hospital', area: 'Whitefield', phone: '+918023456789' },
];

async function createUsers() {
    console.log('👥 Creating users...');
    const created = [];

    for (const u of USERS) {
        try {
            let record;
            try {
                record = await auth.getUserByEmail(u.email);
                console.log(`  ↩  ${u.email} already exists`);
            } catch {
                record = await auth.createUser({ email: u.email, password: u.password, displayName: u.name });
                console.log(`  ✅ Created ${u.email}`);
            }

            await auth.setCustomUserClaims(record.uid, { role: u.role });
            await db.collection('users').doc(record.uid).set({
                uid: record.uid, email: u.email, name: u.name,
                role: u.role, area: u.area, phone: u.phone,
                createdAt: new Date().toISOString(),
            }, { merge: true });

            created.push({ ...u, uid: record.uid });
        } catch (e) {
            console.error(`  ❌ ${u.email}: ${e.message}`);
        }
    }
    return created;
}

async function seedCollection(name, docs) {
    console.log(`📦 Seeding ${name}...`);
    const batch = db.batch();
    docs.forEach(doc => batch.set(db.collection(name).doc(), doc));
    await batch.commit();
    console.log(`  ✅ ${docs.length} documents added to ${name}`);
}

async function main() {
    const users = await createUsers();
    const hospital = users.find(u => u.role === 'hospital');
    const asha = users.find(u => u.role === 'asha');
    const citizen = users.find(u => u.role === 'citizen');
    const now = new Date().toISOString();

    await seedCollection('alerts', AREAS.map((area, i) => ({
        createdBy: asha?.uid ?? 'system', title: `Health Alert #${i + 1} — ${area}`,
        description: `Elevated disease risk detected in ${area}.`,
        area, riskLevel: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'MEDIUM'][i],
        isActive: true, createdAt: now,
    })));

    await seedCollection('cases', AREAS.map((area, i) => ({
        reportedBy: asha?.uid ?? 'system', disease: ['Dengue', 'Malaria', 'Cholera', 'Typhoid', 'COVID'][i],
        area, riskLevel: ['HIGH', 'MEDIUM', 'CRITICAL', 'LOW', 'MEDIUM'][i],
        status: 'active', notes: 'Seed data', createdAt: now, updatedAt: now,
    })));

    await seedCollection('patients', [
        { hospitalId: hospital?.uid ?? 'h1', name: 'Test Patient 1', age: 32, gender: 'male', disease: 'Dengue', riskLevel: 'HIGH', status: 'admitted', admittedAt: now, updatedAt: now },
        { hospitalId: hospital?.uid ?? 'h1', name: 'Test Patient 2', age: 45, gender: 'female', disease: 'Malaria', riskLevel: 'MEDIUM', status: 'admitted', admittedAt: now, updatedAt: now },
    ]);

    await seedCollection('articles', [
        { authorId: asha?.uid ?? 'a1', title: 'Dengue Prevention Tips', body: 'Use mosquito nets and repellents...', category: 'prevention', isPublished: true, publishedAt: now, updatedAt: now },
        { authorId: asha?.uid ?? 'a1', title: 'Staying Hydrated This Summer', body: 'Drink at least 3 litres of water...', category: 'wellness', isPublished: true, publishedAt: now, updatedAt: now },
    ]);

    await seedCollection('surveys', [{
        createdBy: asha?.uid ?? 'a1', title: 'Monthly Health Check-In',
        description: 'Please answer these quick health questions.',
        questions: [
            { id: 'q1', text: 'Do you have fever?', type: 'radio', options: ['Yes', 'No'] },
            { id: 'q2', text: 'Rate your health (1-5)', type: 'radio', options: ['1', '2', '3', '4', '5'] },
        ],
        isActive: true, createdAt: now,
    }]);

    console.log('\n🎉 Seed complete! Test credentials:');
    USERS.forEach(u => console.log(`  ${u.role.toUpperCase()}: ${u.email} / ${u.password}`));
    process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
