#!/usr/bin/env node
// Sets a new admin password and signs out every device.
//
//   npm run reset-password
//   npm run reset-password -- --email you@example.com   (also changes the sign-in email)
//
// Uses the same database as the website: DATABASE_URL and DATABASE_AUTH_TOKEN
// from the environment or from .env. Run it on the server that hosts the site.
import { randomBytes, scrypt as scryptCb } from 'node:crypto';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';
import { createClient } from '@libsql/client';

const scrypt = promisify(scryptCb);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_LENGTH = 10;

try {
	process.loadEnvFile?.();
} catch {
	// no .env file, that's fine
}

function fail(message) {
	console.error(`\n${message}`);
	process.exit(1);
}

// Same format as src/lib/server/auth.ts
async function hashPassword(password) {
	const salt = randomBytes(16);
	const hash = await scrypt(password, salt, 64);
	return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

let lines; // piped input (not a terminal), read line by line

async function ask(question, { hidden = false } = {}) {
	process.stdout.write(question);
	if (!process.stdin.isTTY) {
		lines ??= createInterface({ input: process.stdin, terminal: false })[Symbol.asyncIterator]();
		const next = await lines.next();
		process.stdout.write('\n');
		return next.done ? '' : next.value.trim();
	}
	// Terminal: read keys ourselves so a password isn't shown on screen.
	return new Promise((resolve) => {
		let buf = '';
		const onData = (chunk) => {
			for (const ch of chunk.toString('utf8')) {
				if (ch === '\r' || ch === '\n') {
					process.stdin.off('data', onData);
					process.stdin.setRawMode(false);
					process.stdin.pause();
					process.stdout.write('\n');
					return resolve(buf.trim());
				}
				if (ch === '\u0003') fail('Cancelled. Nothing was changed.');
				if (ch === '\u007f' || ch === '\b') {
					if (buf && !hidden) process.stdout.write('\b \b');
					buf = buf.slice(0, -1);
				} else {
					buf += ch;
					if (!hidden) process.stdout.write(ch);
				}
			}
		};
		process.stdin.setRawMode(true);
		process.stdin.on('data', onData);
		process.stdin.resume();
	});
}

const args = process.argv.slice(2);
const emailIndex = args.indexOf('--email');
let newEmail = emailIndex >= 0 ? (args[emailIndex + 1] ?? '').trim().toLowerCase() : '';
if (emailIndex >= 0 && !EMAIL.test(newEmail)) fail('Give a valid email after --email.');

const url = process.env.DATABASE_URL?.trim() || 'file:local.db';
const authToken = process.env.DATABASE_AUTH_TOKEN?.trim() || undefined;
let db;
try {
	db = createClient({ url, authToken });
} catch (error) {
	fail(`Can't open the database at ${url}: ${error.message}`);
}

let admin;
try {
	({ rows: [admin] } = await db.execute('SELECT email FROM admin WHERE id = 1'));
} catch {
	fail(`No admin table in ${url}. Start the website once so it can set up the database, then try again.`);
}

console.log(`Database: ${url.startsWith('file:') ? url : url.replace(/\?.*$/, '')}`);
if (admin) console.log(`Admin email: ${admin.email}`);
else {
	console.log('No admin account yet. One will be created.');
	if (!newEmail) newEmail = (await ask('Sign-in email: ')).toLowerCase();
	if (!EMAIL.test(newEmail)) fail('That email is not valid. Nothing was changed.');
}

const password = await ask(`New password (at least ${MIN_LENGTH} characters): `, { hidden: true });
if (password.length < MIN_LENGTH) fail(`The password needs at least ${MIN_LENGTH} characters. Nothing was changed.`);
const confirm = await ask('Type it again: ', { hidden: true });
if (confirm !== password) fail("The passwords don't match. Nothing was changed.");

const hash = await hashPassword(password);
const signOutAll = 'DELETE FROM sessions';
if (admin) {
	await db.batch(
		[
			newEmail
				? { sql: 'UPDATE admin SET password_hash = ?, email = ? WHERE id = 1', args: [hash, newEmail] }
				: { sql: 'UPDATE admin SET password_hash = ? WHERE id = 1', args: [hash] },
			signOutAll
		],
		'write'
	);
} else {
	await db.batch(
		[{ sql: 'INSERT INTO admin (id, email, password_hash) VALUES (1, ?, ?)', args: [newEmail, hash] }, signOutAll],
		'write'
	);
}

console.log(`\nDone. ${newEmail ? `Sign in as ${newEmail} ` : 'Sign in '}with the new password. Every device was signed out.`);
db.close();
process.exit(0);
