import { NextResponse } from 'next/server';

// Paths accessible without a login session
const PUBLIC_PATHS = ['/', '/login', '/signup', '/auth/login', '/auth/signup'];

// Map protected path prefixes to required roles
const ROLE_PATHS = {
    '/dashboard/hospital': 'hospital',
    '/dashboard/asha': 'asha',
    '/dashboard/citizen': 'citizen',
    '/patients': 'hospital',
};

function decodeJwtPayload(token) {
    const parts = token.split('.');
    if (parts.length < 2) throw new Error('Invalid token');
    const payloadB64Url = parts[1];
    const payloadB64 = payloadB64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = Buffer.from(payloadB64, 'base64').toString('utf-8');
    return JSON.parse(json);
}

export function proxy(request) {
    const { pathname } = request.nextUrl;

    // Allow public paths and Next.js internals
    if (
        PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/')) ||
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api')    // API routes enforce auth themselves
    ) {
        return NextResponse.next();
    }

    // Optional session cookie (if you later add server-side sessions)
    const sessionCookie = request.cookies.get('__session')?.value;

    // If there is no session cookie, allow the request to proceed.
    // Client-side Firebase Auth will handle whether the user is actually signed in.
    if (!sessionCookie) {
        return NextResponse.next();
    }

    // Role-based path guard (role is stored in the cookie as a claim)
    try {
        const payload = decodeJwtPayload(sessionCookie);
        const userRole = payload?.role;

        if (!userRole || typeof userRole !== 'string') {
            throw new Error('Missing role');
        }

        const normalizedRole = userRole.toLowerCase();
        if (!['hospital', 'asha', 'citizen'].includes(normalizedRole)) {
            throw new Error('Unknown role');
        }

        for (const [prefix, requiredRole] of Object.entries(ROLE_PATHS)) {
            if (pathname.startsWith(prefix) && normalizedRole !== requiredRole) {
                return NextResponse.redirect(new URL(`/dashboard/${normalizedRole}`, request.url));
            }
        }
    } catch {
        // Malformed cookie — clear and redirect to login
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('__session');
        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|public/).*)'],
};
