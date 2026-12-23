import { building } from '$app/env';

// Loads .env while developing. For the built site, `npm start` does it: the server reads
// ORIGIN and BODY_SIZE_LIMIT before this file runs.
if (!building) {
	try {
		process.loadEnvFile?.();
	} catch {
		// No .env file: everything comes from the environment.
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
	/** Locks the keys that are added in the admin. */
	get secretKey() {
		return read('SECRET_KEY');
	}
};
