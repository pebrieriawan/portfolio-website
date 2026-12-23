import { error, json } from '@sveltejs/kit';
import { CalError, connect, disconnect } from '#lib/server/cal.ts';
import { env } from '#lib/server/env.ts';
import { canLock } from '#lib/server/secret.ts';

/** Adds or changes the Cal.com key: { "key": "cal_live_..." }. Saved only when it works. */
export async function PUT({ request }) {
	const body = (await request.json().catch(() => null)) as { key?: unknown } | null;
	const key = typeof body?.key === 'string' ? body.key.trim() : '';
	if (!key) error(400, 'Paste your API key.');
	// One word of plain characters. Anything else can't go in a request header.
	if (key.length > 200 || !/^[\x21-\x7e]+$/.test(key)) error(400, "This key didn't work.");
	if (!canLock()) error(409, env.secretKey ? 'SECRET_KEY needs at least 16 characters.' : 'Set SECRET_KEY in .env first.');
	try {
		return json({ hours: await connect(key) });
	} catch (err) {
		if (!(err instanceof CalError)) throw err;
		if (err.reason === 'key') error(400, "This key didn't work.");
		error(502, "Couldn't connect. Try again.");
	}
}

/** Forgets the key. The schedule on Cal.com stays as it is. */
export async function DELETE() {
	await disconnect();
	return json({ ok: true });
}
