// POST /api/email/send — sends email via nodemailer
// Used for alerts, reports, notifications
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * POST body:
 * {
 *   to: string | string[],      // recipient emails
 *   subject: string,
 *   html: string,               // HTML body
 *   area?: string,              // if provided, look up all users in area and email them
 *   saveNotification?: boolean  // also create Firestore notification record
 * }
 */
export const POST = withAuth(async (request, _ctx, token) => {
    const body = await request.json();
    const { to, subject, html, area, saveNotification = false } = body;

    if (!subject || !html) {
        return NextResponse.json({ error: 'subject and html are required' }, { status: 400 });
    }

    let recipients = typeof to === 'string' ? [to] : (to ?? []);

    // If area provided, fetch all user emails in that area
    if (area) {
        const usersSnap = await getAdminDb().collection('users').where('area', '==', area).get();
        const areaEmails = usersSnap.docs.map(d => d.data().email).filter(Boolean);
        recipients = [...new Set([...recipients, ...areaEmails])];
    }

    if (recipients.length === 0) {
        return NextResponse.json({ error: 'No recipients found' }, { status: 400 });
    }

    // Send email
    const info = await transporter.sendMail({
        from: `"Astrax Health" <${process.env.SMTP_USER}>`,
        to: recipients.join(', '),
        subject,
        html,
    });

    // Optionally save as Firestore notifications
    if (saveNotification) {
        const db = getAdminDb();
        const usersSnap = await db.collection('users').where('email', 'in', recipients.slice(0, 10)).get();
        const batch = db.batch();
        const sentAt = new Date().toISOString();
        usersSnap.docs.forEach(d => {
            const ref = db.collection('notifications').doc();
            batch.set(ref, {
                recipientId: d.id, senderId: token.uid, type: 'email',
                title: subject, message: html.replace(/<[^>]+>/g, '').slice(0, 200),
                read: false, sentAt,
            });
        });
        await batch.commit();
    }

    return NextResponse.json({
        success: true,
        messageId: info.messageId,
        recipientCount: recipients.length,
    });
}, [ROLES.ASHA, ROLES.HOSPITAL]);
