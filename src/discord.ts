
import {auth} from './auth';
import {type Actions, redirect, type RequestEvent} from '@sveltejs/kit';
import {error} from '@sveltejs/kit';

export async function GetDiscordSessionOrRedirectToLoginPage(
    event: Pick<RequestEvent, 'request' | 'locals'>
) {
    const user = event.locals.user;
    if (!user) redirect(303, '/login');

    const accounts = await auth.api.listUserAccounts({
        request: event.request,
        headers: event.request.headers,
        asResponse: false
    });

    const session = accounts.find(account => account.providerId === 'discord');
    if (!session) redirect(303, "/login")
    return { session, user }
}

export async function GetDiscordIDOrRedirectToLoginPage(
    event: Pick<RequestEvent, 'request' | 'locals'>
): Promise<string> {
    const { session } = await GetDiscordSessionOrRedirectToLoginPage(event)
    return session.accountId;
}