export interface Toast {
	id: number;
	message: string;
	tone: 'success' | 'download' | 'error';
}

let nextId = 1;

export const toasts = $state<Toast[]>([]);

/** Longer messages stay a little longer, so there's time to read them. */
export function toast(message: string, tone: Toast['tone'] = 'success', ms = Math.max(3200, message.length * 80)) {
	// The same message again takes the place of the one still showing, instead of piling up.
	const same = toasts.findIndex((t) => t.message === message && t.tone === tone);
	if (same !== -1) toasts.splice(same, 1);
	const id = nextId++;
	toasts.push({ id, message, tone });
	setTimeout(() => dismiss(id), ms);
}

export function dismiss(id: number) {
	const i = toasts.findIndex((t) => t.id === id);
	if (i !== -1) toasts.splice(i, 1);
}
