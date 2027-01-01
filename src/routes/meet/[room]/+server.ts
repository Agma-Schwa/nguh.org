import { error } from '@sveltejs/kit';
import { JITSI_DOMAIN } from '$app/env/private';
import { NormalizeMeetingID, RedirectToMeeting } from '#lib/server/jitsi.js';
import type { RequestHandler } from './$types';
import { RequireDiscordAccount } from '#lib/server/discord.js';

async function RoomExists(room: string): Promise<boolean> {
    const url = new URL('http://127.0.0.1:5280/room-size');
    url.searchParams.set('room', room);
    url.searchParams.set('domain', JITSI_DOMAIN);

    const response = await fetch(url, {
        headers: {
            Host: JITSI_DOMAIN
        },
        signal: AbortSignal.timeout(3000)
    }).catch(() => {
        error(503, 'Meeting server unavailable');
    });

    if (response.status === 404) return false;
    if (!response.ok) error(503, 'Unable to check meeting status');
    return true;
}

export const GET: RequestHandler = async (event) => {
    const room = NormalizeMeetingID(event.params.room);
    if (!room) error(400, 'Invalid room name');

    const { session, user } = await RequireDiscordAccount(event, `/meet/${room}`);
    if (!(await RoomExists(room))) error(404, `No meeting room with name ${room}`);

    return RedirectToMeeting(event, room, session.accountId, user);
};
