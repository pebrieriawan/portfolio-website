// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		interface Locals {
			/** True when the request comes from the signed-in admin. */
			admin: boolean;
		}
	}
}

export {};
