// POST /api/sms/send — sends SMS via Twilio
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

function normalizePhone(raw) {
    const v = String(raw ?? '').trim();
    if (!v) return null;
    // If already E.164-ish, keep it
    if (v.startsWith('+')) return v;
    // Otherwise assume India if 10 digits
    const digits = v.replace(/\D/g, '');
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
    return null;
}

export const POST = withAuth(async (request) => {
    const body = await request.json();
    const { to, message, area } = body;

    if (!message || !String(message).trim()) {
        return NextResponse.json({ error: 'message is required' }, { status: 400 });
    }

    let recipients = typeof to === 'string' ? [to] : (to ?? []);

    // If area provided, fetch all user phone numbers in that area
    if (area) {
        const usersSnap = await getAdminDb().collection('users').where('area', '==', area).get();
        const areaPhones = usersSnap.docs.map(d => d.data().phone).filter(Boolean);
        recipients = [...new Set([...recipients, ...areaPhones])];
    }

    const normalized = recipients.map(normalizePhone).filter(Boolean);
    const uniqueRecipients = [...new Set(normalized)];

    if (uniqueRecipients.length === 0) {
        return NextResponse.json({ error: 'No recipients found' }, { status: 400 });
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;

    if (!accountSid || !authToken || !from) {
        return NextResponse.json({ error: 'Twilio env vars missing: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER' }, { status: 500 });
    }

    const twilio = (await import('twilio')).default;
    const client = twilio(accountSid, authToken);

    const results = await Promise.allSettled(
        uniqueRecipients.map(async (phone) => {
            const msg = await client.messages.create({ from, to: phone, body: message });
            return { to: phone, sid: msg.sid };
        })
    );

    const sent = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    const failed = results
        .filter(r => r.status === 'rejected')
        .map(r => ({ error: r.reason?.message ?? 'Failed to send' }));

    return NextResponse.json({
        success: failed.length === 0,
        sentCount: sent.length,
        failedCount: failed.length,
        sent,
        failed,
    });
}, [ROLES.ASHA, ROLES.HOSPITAL]);
