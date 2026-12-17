import { building } from '$app/env';

// Load .env in development (production reads the real environment).
if (!building) {
	try {
		process.loadEnvFile?.();
	} catch {
		// no .env file, that's fine
	}
}

function read(name: string): string | undefined {
	const value = process.env[name];
	return value && value.trim() !== '' ? value.trim() : undefined;
}

export const env = {
	get databaseUrl() {
		return read('DATABASE_URL') ?? 'file:local.db';
	},
	get databaseAuthToken() {
		return read('DATABASE_AUTH_TOKEN');
	},
	get adminEmail() {
		return read('ADMIN_EMAIL');
	},
	get adminPassword() {
		return read('ADMIN_PASSWORD');
	},
	get githubUsername() {
		return read('GITHUB_USERNAME');
	},
	get githubToken() {
		return read('GITHUB_TOKEN');
	},
	/** The time zone used to split visits into days, like Asia/Makassar. */
	get timeZone() {
		return read('TIME_ZONE') ?? 'UTC';
	}
};
