// GET    /api/articles/[articleId]
// PUT    /api/articles/[articleId]
// DELETE /api/articles/[articleId]
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, { params }) => {
    const doc = await getAdminDb().collection('articles').doc(params.articleId).get();
    if (!doc.exists) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    return NextResponse.json({ article: { id: doc.id, ...doc.data() } });
});

export const PUT = withAuth(async (request, { params }, token) => {
    const body = await request.json();
    const allowed = ['title', 'body', 'category', 'imageUrl', 'isPublished'];
    const updates = Object.fromEntries(Object.entries(body).filter(([k]) => allowed.includes(k)));
    updates.updatedAt = new Date().toISOString();
    await getAdminDb().collection('articles').doc(params.articleId).update(updates);
    return NextResponse.json({ message: 'Article updated', updates });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

export const DELETE = withAuth(async (request, { params }) => {
    await getAdminDb().collection('articles').doc(params.articleId).delete();
    return NextResponse.json({ message: 'Article deleted' });
}, [ROLES.ASHA, ROLES.HOSPITAL]);
