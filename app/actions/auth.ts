'use server';

import { cookies } from 'next/headers';
import { SignJWT } from 'jose';
import { getJwtSecretKey, verifySessionToken } from '@/lib/jwt';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { headers } from 'next/headers';

function getAdminCredentials() {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;
    if (process.env.NODE_ENV === 'production' && (!username || !password)) {
        throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set in production');
    }
    return {
        username: username ?? 'admin',
        password: password ?? 'epuc2026',
    };
}

export async function login(data: FormData) {
    const hdrs = headers();
    const ip = clientIp(hdrs.get('x-forwarded-for'));
    const rl = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.ok) {
        return { success: false, error: 'Trop de tentatives. Réessayez dans quelques minutes.' };
    }

    const username = data.get('username') as string;
    const password = data.get('password') as string;
    const { username: adminUser, password: adminPass } = getAdminCredentials();

    if (username === adminUser && password === adminPass) {
        const expires = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);

        const session = await new SignJWT({ user: adminUser, role: 'admin' })
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setExpirationTime('10d')
            .sign(getJwtSecretKey());

        cookies().set('epuc_session', session, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            expires: expires,
            sameSite: 'lax',
            path: '/',
        });

        return { success: true };
    }

    return { success: false, error: 'Identifiants incorrects' };
}

export async function logout() {
    cookies().delete('epuc_session');
}

export async function verifySession(token: string | undefined = '') {
    return verifySessionToken(token);
}
