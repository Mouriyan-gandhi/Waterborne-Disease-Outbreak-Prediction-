// GET /api/notifications  — get user's notifications
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';

export const GET = withAuth(async (request, context, token) => {
    const snap = await adminDb
        .collection('notifications')
        .where('recipientId', '==', token.uid)
        .orderBy('sentAt', 'desc')
        .limit(50)
        .get();

    const notifications = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const unreadCount = notifications.filter(n => !n.read).length;
    return NextResponse.json({ notifications, unreadCount });
});

