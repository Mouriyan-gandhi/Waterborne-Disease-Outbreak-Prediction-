// GET  /api/articles   — list published articles
// POST /api/articles   — create article (ASHA / HOSPITAL)
import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import { withAuth } from '@/lib/firebase/auth';
import { ROLES } from '@/lib/constants/roles';

export const GET = withAuth(async (request, context, token) => {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit') ?? '20');

    let query = getAdminDb().collection('articles').where('isPublished', '==', true).orderBy('publishedAt', 'desc').limit(limit);
    if (category) query = query.where('category', '==', category);

    const snap = await query.get();
    const articles = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ articles, total: articles.length });
});

export const POST = withAuth(async (request, context, token) => {
    const { title, body, category, imageUrl } = await request.json();
    if (!title || !body) return NextResponse.json({ error: 'title and body are required' }, { status: 400 });

    const article = {
        authorId: token.uid,
        title,
        body,
        category: category ?? 'general',
        imageUrl: imageUrl ?? null,
        isPublished: true,
        publishedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    const ref = await getAdminDb().collection('articles').add(article);
    return NextResponse.json({ id: ref.id, ...article }, { status: 201 });
}, [ROLES.ASHA, ROLES.HOSPITAL]);

