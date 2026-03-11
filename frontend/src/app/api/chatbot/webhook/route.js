// POST /api/chatbot/webhook  — public chatbot webhook handler
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';

// Intent handlers
const INTENTS = {
    'get.alerts': async ({ area }) => {
        const snap = await adminDb
            .collection('alerts')
            .where('isActive', '==', true)
            .orderBy('createdAt', 'desc')
            .limit(3)
            .get();
        const alerts = snap.docs.map(d => d.data());
        if (!alerts.length) return 'No active health alerts right now. Stay safe! 😊';
        return alerts.map(a => `🚨 ${a.title} (${a.riskLevel}) — ${a.area}`).join('\n');
    },

    'get.symptoms': async () => {
        return '📋 Common symptoms to watch:\n• Fever > 38°C\n• Difficulty breathing\n• Persistent cough\n• Skin rashes\n\nPlease consult your ASHA worker or nearest hospital if you experience these.';
    },

    'submit.report': async () => '📝 To report a problem, please open the app and tap "Report a Problem" on your dashboard.',
    'get.helpline': async () => '📞 National Health Helpline: 1800-180-1104 (free, 24x7)',
    'default': async () => "I'm here to help! Ask me about health alerts, symptoms, or how to report a problem.",
};

export async function POST(request) {
    try {
        const body = await request.json();
        const intent = body?.queryResult?.intent?.displayName ?? 'default';
        const params = body?.queryResult?.parameters ?? {};

        const handler = INTENTS[intent] ?? INTENTS['default'];
        const reply = await handler(params);

        return NextResponse.json({ fulfillmentText: reply });
    } catch (err) {
        console.error('[chatbot/webhook]', err);
        return NextResponse.json({ fulfillmentText: 'Sorry, something went wrong. Please try again.' });
    }
}

