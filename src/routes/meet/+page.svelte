<script lang="ts">
    import Page from '#lib/components/Page.svelte';
    import Stripe from '#lib/components/Stripe.svelte';
    import type { PageProps } from './$types';

    let { form }: PageProps = $props();
</script>

<Page name="Meetings" />
<Stripe>Create a New Meeting</Stripe>

<section>
    <form method="POST" class="mx-auto flex w-full max-w-md flex-col gap-3">
        <label for="meeting-id">Meeting ID</label>
        <input
            id="meeting-id"
            name="room"
            type="text"
            class="rounded border border-(--accentcolour) px-3 py-2"
            required
            maxlength="100"
            pattern="[A-Za-z0-9\-]+"
            title="Use letters, numbers, and hyphens"
            aria-invalid={form?.invalidRoom || undefined}
            aria-describedby={form?.invalidRoom ? 'meeting-id-error' : undefined}
        />
        {#if form?.invalidRoom}
            <p id="meeting-id-error" role="alert">Invalid meeting ID!</p>
        {/if}
        <button type="submit">Start Meeting</button>
    </form>
</section>
