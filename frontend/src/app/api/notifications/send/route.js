// POST /api/notifications/send  — broadcast notification (ASHA / HOSPITAL)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const POST = withAuth(async (request, context, token) => {
    const { recipientIds, type, title, message, data } = await request.json();

    if (!recipientIds?.length || !title || !message) {
        return NextResponse.json({ error: 'recipientIds[], title, and message are required' }, { status: 400 });
    }

    const batch = adminDb.batch();
    const sentAt = new Date().toISOString();

    recipientIds.forEach(recipientId => {
        const ref = getAdminDb().collection('notifications').doc();
        batch.set(ref, {
            recipientId,
            senderId: token.uid,
            type: type ?? 'system',
            title,
            message,
            data: data ?? null,
            read: false,
            sentAt,
        });
    });

    await batch.commit();
    return NextResponse.json({ message: `Notification sent to ${recipientIds.length} user(s)` }, { status: 201 });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

