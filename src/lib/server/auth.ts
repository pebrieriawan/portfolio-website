import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Cookies } from '@sveltejs/kit';
import { db } from './db';
import { env } from './env';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const SESSION_COOKIE = 'session';
const SESSION_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

/** "scrypt$salt$hash", so each password carries its own salt. */
export async function hashPassword(password: string): Promise<string> {
	const salt = randomBytes(16);
	const hash = await scrypt(password, salt, 64);
	return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [kind, saltB64, hashB64] = stored.split('$');
	if (kind !== 'scrypt' || !saltB64 || !hashB64) return false;
	const expected = Buffer.from(hashB64, 'base64');
	const actual = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length);
	return timingSafeEqual(expected, actual);
}

export interface Admin {
	email: string;
	passwordHash: string;
}

/** The admin account. Created from ADMIN_EMAIL and ADMIN_PASSWORD on first start. */
export async function getAdmin(): Promise<Admin | null> {
	const c = await db();
	let { rows } = await c.execute('SELECT email, password_hash FROM admin WHERE id = 1');
	if (!rows[0] && env.adminEmail && env.adminPassword) {
		await c.execute({
			sql: 'INSERT OR IGNORE INTO admin (id, email, password_hash) VALUES (1, ?, ?)',
			args: [env.adminEmail.toLowerCase(), await hashPassword(env.adminPassword)]
		});
		({ rows } = await c.execute('SELECT email, password_hash FROM admin WHERE id = 1'));
	}
	return rows[0] ? { email: String(rows[0].email), passwordHash: String(rows[0].password_hash) } : null;
}

export async function setAdminPassword(password: string) {
	await (await db()).execute({
		sql: 'UPDATE admin SET password_hash = ? WHERE id = 1',
		args: [await hashPassword(password)]
	});
}

export async function setAdminEmail(email: string) {
	await (await db()).execute({ sql: 'UPDATE admin SET email = ? WHERE id = 1', args: [email.toLowerCase()] });
}

const tokenId = (token: string) => createHash('sha256').update(token).digest('hex');

function setCookie(cookies: Cookies, token: string, expires: number, secure: boolean) {
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure,
		expires: new Date(expires)
	});
}

/** Signs this browser in. The cookie gets the token, the database only its hash. */
export async function createSession(cookies: Cookies, secure: boolean) {
	const token = randomBytes(32).toString('base64url');
	const expires = Date.now() + SESSION_DAYS * DAY;
	await (await db()).execute({
		sql: 'INSERT INTO sessions (id, expires_at) VALUES (?, ?)',
		args: [tokenId(token), expires]
	});
	setCookie(cookies, token, expires, secure);
}

const DROP_SESSION = 'DELETE FROM sessions WHERE id = ?';

/** True when the cookie holds a valid session. Long sessions are extended as they're used. */
export async function validateSession(cookies: Cookies, secure: boolean): Promise<boolean> {
	const token = cookies.get(SESSION_COOKIE);
	if (!token) return false;
	const c = await db();
	const id = tokenId(token);
	const { rows } = await c.execute({ sql: 'SELECT expires_at FROM sessions WHERE id = ?', args: [id] });
	const expiresAt = rows[0] ? Number(rows[0].expires_at) : 0;
	if (expiresAt < Date.now()) {
		if (rows[0]) await c.execute({ sql: DROP_SESSION, args: [id] });
		cookies.delete(SESSION_COOKIE, { path: '/' });
		return false;
	}
	if (expiresAt - Date.now() < (SESSION_DAYS / 2) * DAY) {
		const expires = Date.now() + SESSION_DAYS * DAY;
		await c.execute({ sql: 'UPDATE sessions SET expires_at = ? WHERE id = ?', args: [expires, id] });
		setCookie(cookies, token, expires, secure);
	}
	return true;
}

export async function endSession(cookies: Cookies) {
	const token = cookies.get(SESSION_COOKIE);
	if (token) await (await db()).execute({ sql: DROP_SESSION, args: [tokenId(token)] });
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

/** Signs out every other device, e.g. after a password change. */
export async function endOtherSessions(cookies: Cookies) {
	const token = cookies.get(SESSION_COOKIE);
	const c = await db();
	if (token) await c.execute({ sql: 'DELETE FROM sessions WHERE id != ?', args: [tokenId(token)] });
	await c.execute({ sql: 'DELETE FROM sessions WHERE expires_at < ?', args: [Date.now()] });
}

// Slows down password guessing: 5 failed tries per address in 15 minutes. Kept in memory,
// so a restart clears it.
const attempts = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60 * 1000;
const MAX_TRIES = 5;

export function isRateLimited(ip: string) {
	const a = attempts.get(ip);
	if (!a || a.until < Date.now()) return false;
	return a.count >= MAX_TRIES;
}

export function recordFailure(ip: string) {
	const now = Date.now();
	// Old entries go once in a while, so the list can't keep growing.
	if (attempts.size > 1000) for (const [key, old] of attempts) if (old.until < now) attempts.delete(key);
	const a = attempts.get(ip);
	if (!a || a.until < now) attempts.set(ip, { count: 1, until: now + WINDOW });
	else a.count++;
}

export function clearFailures(ip: string) {
	attempts.delete(ip);
}
