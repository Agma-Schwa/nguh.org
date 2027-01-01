import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { SignJWT } from 'jose';
import { GetDiscordSessionOrRedirectToLoginPage } from '../../../discord';
import {
    JITSI_DOMAIN,
    JITSI_APP_ID,
    JITSI_APP_SECRET,
    JITSI_HOST_DISCORD_IDS
} from '$app/env/private';

const secret = new TextEncoder().encode(JITSI_APP_SECRET);
const hosts = new Set(
    JITSI_HOST_DISCORD_IDS
        .split(',')
        .map(id => id.trim())
        .filter(Boolean)
);

export const GET: RequestHandler = async (event) => {
    // Check that the user is logged in.
    const { session, user } = await GetDiscordSessionOrRedirectToLoginPage(event);

    // Check that the room name is valid.
    const room = event.params.room.toLowerCase();
    if (!/^[a-z0-9-]{1,100}$/.test(room)) error(400, 'Invalid room name');

    // Create a token.
    const token = await new SignJWT({
        room,
        context: {
            user: {
                id: session.accountId,
                name: user.name,
                avatar: user.image ?? '',
                affiliation: hosts.has(session.accountId) ? 'owner' : 'member'
            }
        }
    })
        .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
        .setIssuer(JITSI_APP_ID)
        .setAudience(JITSI_APP_ID)
        .setSubject(JITSI_DOMAIN)
        .setIssuedAt()
        .setExpirationTime('10m')
        .sign(secret);

    // Redirect to jitsi.
    const url = new URL(`/${room}`, `https://${JITSI_DOMAIN}`);
    url.searchParams.set('jwt', token);
    return new Response(null, {
        status: 303,
        headers: {
            Location: url.toString(),
            'Cache-Control': 'no-store',
            'Referrer-Policy': 'no-referrer'
        }
    });
};