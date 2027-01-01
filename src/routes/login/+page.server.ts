import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { auth } from '#lib/server/auth.js';
import { StartDiscordSignIn } from '#lib/server/discord.js';

export const actions: Actions = {
    login: async ({ request, url }) => {
        const returnTo = url.searchParams.get('returnTo');
        if (returnTo === '/ccc/vote' || returnTo === '/meet') return StartDiscordSignIn(request, returnTo);
        const room = returnTo?.match(/^\/meet\/([a-z0-9-]{1,100})$/)?.[1];
        return StartDiscordSignIn(request, room ? `/meet/${room}` : undefined);
    },
    logout: async ({ request }) => {
        await auth.api.signOut({ request, headers: request.headers, asResponse: false });
        redirect(303, '/login');
    }
};
