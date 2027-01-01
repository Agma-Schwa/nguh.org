import { redirect, type RequestEvent } from '@sveltejs/kit';
import { SignJWT } from 'jose';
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

export function NormalizeMeetingID(value: FormDataEntryValue | null): string | null {
    if (typeof value !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(value)) return null;
    return value.toLowerCase();
}

export function IsMeetingHost(discordId: string): boolean {
    return hosts.has(discordId);
}

export async function RedirectToMeeting(
    event: Pick<RequestEvent, 'setHeaders'>,
    room: string,
    discordId: string,
    user: NonNullable<App.Locals['user']>
): Promise<never> {
    const token = await new SignJWT({
        room,
        context: {
            user: {
                id: discordId,
                name: user.name,
                avatar: user.image ?? '',
                affiliation: IsMeetingHost(discordId) ? 'owner' : 'member'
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

    const url = new URL(`/${room}`, `https://${JITSI_DOMAIN}`);
    url.searchParams.set('jwt', token);
    event.setHeaders({
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer'
    });
    redirect(303, url, { external: [url.origin] });
}
