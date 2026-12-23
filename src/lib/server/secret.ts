import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { env } from './env';

// Locks a value before it goes into the database, so a copy of the database alone
// doesn't give it away. SECRET_KEY opens it and lives outside the database.

const SHORTEST = 16;

/** Whether SECRET_KEY is set and long enough. */
export const canLock = () => (env.secretKey ?? '').length >= SHORTEST;

const keyFor = (salt: Buffer) => scryptSync(env.secretKey ?? '', salt, 32);

/** AES-256-GCM: salt, nonce, tag and text in one string. */
export function lock(text: string): string {
	if (!canLock()) throw new Error('SECRET_KEY is missing or too short.');
	const salt = randomBytes(16);
	const nonce = randomBytes(12);
	const cipher = createCipheriv('aes-256-gcm', keyFor(salt), nonce);
	const locked = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
	return Buffer.concat([salt, nonce, cipher.getAuthTag(), locked]).toString('base64');
}

/** The text again, or null when SECRET_KEY changed or the value was edited. */
export function unlock(value: string): string | null {
	if (!canLock()) return null;
	try {
		const raw = Buffer.from(value, 'base64');
		const decipher = createDecipheriv('aes-256-gcm', keyFor(raw.subarray(0, 16)), raw.subarray(16, 28), { authTagLength: 16 });
		decipher.setAuthTag(raw.subarray(28, 44));
		return Buffer.concat([decipher.update(raw.subarray(44)), decipher.final()]).toString('utf8');
	} catch {
		return null;
	}
}
