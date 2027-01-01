
import {auth} from './auth.js';
import {error, redirect, type RequestEvent} from '@sveltejs/kit';

type DiscordReturnPath = '/ccc/vote' | '/meet' | `/meet/${string}`;

function LoginPath(returnTo?: DiscordReturnPath) {
    return returnTo ? `/login?${new URLSearchParams({ returnTo })}` : '/login';
}

export async function StartDiscordSignIn(request: Request, returnTo?: DiscordReturnPath): Promise<never> {
    const { url } = await auth.api.signInSocial({
        request,
        asResponse: false,
        body: {
            provider: 'discord',
            callbackURL: returnTo ?? '/login',
            errorCallbackURL: LoginPath(returnTo)
        }
    });

    if (!url) error(502, 'Could not start Discord sign-in');
    redirect(303, url, { external: ['https://discord.com'] });
}

export async function RequireDiscordAccount(
    event: Pick<RequestEvent, 'request' | 'locals' | 'setHeaders'>,
    returnTo: DiscordReturnPath
) {
    const user = event.locals.user;
    if (!user) {
        event.setHeaders({ 'Cache-Control': 'no-store' });
        return StartDiscordSignIn(event.request, returnTo);
    }

    const accounts = await auth.api.listUserAccounts({
        request: event.request,
        headers: event.request.headers,
        asResponse: false
    });

    const session = accounts.find(account => account.providerId === 'discord');
    if (!session) redirect(303, LoginPath(returnTo));
    return { session, user }
}
