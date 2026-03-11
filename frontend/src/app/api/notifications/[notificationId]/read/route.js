// PUT /api/notifications/[notificationId]/read  — mark as read
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';

export const PUT = withAuth(async (request, { params }, token) => {
    const ref = getAdminDb().collection('notifications').doc(params.notificationId);
    const doc = await ref.get();

    if (!doc.exists) return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    if (doc.data().recipientId !== token.uid) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    await ref.update({ read: true, readAt: new Date().toISOString() });
    return NextResponse.json({ message: 'Notification marked as read' });
});
