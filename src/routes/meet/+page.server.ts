import { error, fail, type RequestEvent } from '@sveltejs/kit';
import { IsMeetingHost, NormalizeMeetingID, RedirectToMeeting } from '#lib/server/jitsi.js';
import type { Actions, PageServerLoad } from './$types';
import { RequireDiscordAccount } from '#lib/server/discord.js';

async function RequireMeetingHost(event: RequestEvent) {
    const account = await RequireDiscordAccount(event, '/meet');
    if (!IsMeetingHost(account.session.accountId))
        error(403, 'Forbidden\nMissing permissions to create a new meeting.');
    return account;
}

export const load: PageServerLoad = async (event) => {
    await RequireMeetingHost(event);
};

export const actions: Actions = {
    default: async (event) => {
        const { session, user } = await RequireMeetingHost(event);
        const room = NormalizeMeetingID((await event.request.formData()).get('room'));
        if (!room) return fail(400, { invalidRoom: true });
        return RedirectToMeeting(event, room, session.accountId, user);
    }
};
