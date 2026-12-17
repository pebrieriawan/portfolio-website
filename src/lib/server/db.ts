import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createClient, type Client, type InValue } from '@libsql/client';
import { env } from './env';
import { defaultSettings, seedBadges, seedProjects, seedSocialLinks } from './seed';

let client: Client | null = null;
let ready: Promise<void> | null = null;

const schema = [
	`CREATE TABLE IF NOT EXISTS settings (
		key TEXT PRIMARY KEY,
		value TEXT NOT NULL
	)`,
	`CREATE TABLE IF NOT EXISTS projects (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		title TEXT NOT NULL,
		description TEXT NOT NULL DEFAULT '',
		github_url TEXT NOT NULL DEFAULT '',
		icon TEXT NOT NULL DEFAULT 'fc:folder',
		published INTEGER NOT NULL DEFAULT 1,
		position INTEGER NOT NULL DEFAULT 0,
		repo_id INTEGER,
		created_at TEXT NOT NULL,
		updated_at TEXT NOT NULL
	)`,
	`CREATE TABLE IF NOT EXISTS badges (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		icon TEXT NOT NULL,
		position INTEGER NOT NULL DEFAULT 0
	)`,
	`CREATE TABLE IF NOT EXISTS social_links (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		platform TEXT NOT NULL,
		label TEXT NOT NULL,
		url TEXT NOT NULL,
		icon TEXT NOT NULL,
		visible INTEGER NOT NULL DEFAULT 1,
		position INTEGER NOT NULL DEFAULT 0
	)`,
	`CREATE TABLE IF NOT EXISTS files (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		mime TEXT NOT NULL,
		size INTEGER NOT NULL,
		data BLOB NOT NULL,
		created_at TEXT NOT NULL
	)`,
	`CREATE TABLE IF NOT EXISTS stats (
		key TEXT PRIMARY KEY,
		value INTEGER NOT NULL DEFAULT 0
	)`,
	`CREATE TABLE IF NOT EXISTS admin (
		id INTEGER PRIMARY KEY CHECK (id = 1),
		email TEXT NOT NULL,
		password_hash TEXT NOT NULL
	)`,
	`CREATE TABLE IF NOT EXISTS sessions (
		id TEXT PRIMARY KEY,
		expires_at INTEGER NOT NULL
	)`,
	`CREATE TABLE IF NOT EXISTS visitors (
		day TEXT NOT NULL,
		hash TEXT NOT NULL,
		PRIMARY KEY (day, hash)
	)`,
	`CREATE TABLE IF NOT EXISTS daily_stats (
		day TEXT NOT NULL,
		key TEXT NOT NULL,
		value INTEGER NOT NULL DEFAULT 0,
		PRIMARY KEY (day, key)
	)`,
	`CREATE TABLE IF NOT EXISTS visit_sources (
		day TEXT NOT NULL,
		source TEXT NOT NULL,
		count INTEGER NOT NULL DEFAULT 0,
		PRIMARY KEY (day, source)
	)`,
	`CREATE TABLE IF NOT EXISTS short_links (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		slug TEXT NOT NULL UNIQUE,
		name TEXT NOT NULL,
		icon TEXT NOT NULL,
		created_at TEXT NOT NULL
	)`
];

function getClient(): Client {
	if (!client) {
		// A local database file needs its folder, e.g. /home/data on Azure App Service.
		if (env.databaseUrl.startsWith('file:')) {
			mkdirSync(dirname(env.databaseUrl.replace(/^file:(\/\/)?/, '')), { recursive: true });
		}
		client = createClient({ url: env.databaseUrl, authToken: env.databaseAuthToken });
	}
	return client;
}

export const now = () => new Date().toISOString();

async function migrateAndSeed(db: Client) {
	await db.batch(schema, 'write');

	const { rows } = await db.execute('SELECT COUNT(*) AS n FROM settings');
	if (Number(rows[0].n) > 0) return moveProfileFields(db);

	// First start: fill the site with the content from the design.
	const t = now();
	const stmts: { sql: string; args: InValue[] }[] = [];
	for (const [key, value] of Object.entries(defaultSettings)) {
		stmts.push({ sql: 'INSERT INTO settings (key, value) VALUES (?, ?)', args: [key, JSON.stringify(value)] });
	}
	seedProjects.forEach((p, i) =>
		stmts.push({
			sql: `INSERT INTO projects (title, description, github_url, icon, published, position, created_at, updated_at)
			      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
			args: [p.title, p.description, p.githubUrl, p.icon, p.published ? 1 : 0, i, t, t]
		})
	);
	seedBadges.forEach((b, i) =>
		stmts.push({ sql: 'INSERT INTO badges (name, icon, position) VALUES (?, ?, ?)', args: [b.name, b.icon, i] })
	);
	seedSocialLinks.forEach((s, i) =>
		stmts.push({
			sql: 'INSERT INTO social_links (platform, label, url, icon, visible, position) VALUES (?, ?, ?, ?, 1, ?)',
			args: [s.platform, s.label, s.url, s.icon, i]
		})
	);
	stmts.push({ sql: "INSERT OR IGNORE INTO stats (key, value) VALUES ('visitors', 0), ('cv_downloads', 0)", args: [] });
	await db.batch(stmts, 'write');
}

/**
 * Older versions kept the logo text (shortName) and the public email in the
 * profile. The logo text now lives in the site settings, and the email comes
 * from the Email entry in social links.
 */
async function moveProfileFields(db: Client) {
	const { rows } = await db.execute("SELECT key, value FROM settings WHERE key IN ('profile', 'site')");
	const stored = Object.fromEntries(rows.map((r) => [String(r.key), JSON.parse(String(r.value))]));
	const profile = stored.profile ?? {};
	if (!('shortName' in profile) && !('publicEmail' in profile)) return;

	const stmts: { sql: string; args: InValue[] }[] = [];
	const site = stored.site ?? defaultSettings.site;
	if (!site.logoText) {
		site.logoText = String(profile.shortName || defaultSettings.site.logoText);
		stmts.push({ sql: "UPDATE settings SET value = ? WHERE key = 'site'", args: [JSON.stringify(site)] });
	}
	const email = String(profile.publicEmail ?? '').trim();
	if (email) {
		const links = await db.execute("SELECT COUNT(*) AS n FROM social_links WHERE url LIKE 'mailto:%'");
		if (Number(links.rows[0].n) === 0) {
			stmts.push({
				sql: `INSERT INTO social_links (platform, label, url, icon, visible, position)
				      VALUES ('email', 'Email', ?, 'logos:google-gmail', 1, (SELECT COALESCE(MAX(position), -1) + 1 FROM social_links))`,
				args: [`mailto:${email}`]
			});
		}
	}
	delete profile.shortName;
	delete profile.publicEmail;
	stmts.push({ sql: "UPDATE settings SET value = ? WHERE key = 'profile'", args: [JSON.stringify(profile)] });
	await db.batch(stmts, 'write');
}

/** The database, with tables created and seeded on first use. */
export async function db(): Promise<Client> {
	const c = getClient();
	ready ??= migrateAndSeed(c).catch((err) => {
		ready = null;
		throw err;
	});
	await ready;
	return c;
}
