import { error, json } from '@sveltejs/kit';
import { CalError, calConnected, ownZone, parseBlock, readHours, writeHours } from '#lib/server/cal.ts';

const failed = (err: unknown) => {
	if (err instanceof CalError) return json({ message: err.message, reason: err.reason }, { status: 502 });
	throw err;
};

/** The hours as they are on Cal.com right now. */
export async function GET() {
	if (!(await calConnected())) error(409, 'Connect Cal.com first.');
	try {
		return json({ hours: await readHours() });
	} catch (err) {
		return failed(err);
	}
}

/** Changes the hours on Cal.com: { "days": [0, 1], "from": "09:00", "to": "17:00" }. */
export async function PUT({ request }) {
	if (!(await calConnected())) error(409, 'Connect Cal.com first.');
	const block = parseBlock(await request.json().catch(() => null));
	if (!block) error(400, 'Choose at least one day, and an end time after the start time.');
	try {
		return json({ hours: await writeHours(block, await ownZone()) });
	} catch (err) {
		return failed(err);
	}
}
