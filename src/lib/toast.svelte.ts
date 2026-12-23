export interface Toast {
	id: number;
	message: string;
	tone: 'success' | 'download' | 'error';
}

let nextId = 1;

export const toasts = $state<Toast[]>([]);

export function toast(message: string, tone: Toast['tone'] = 'success', ms = 3200) {
	const id = nextId++;
	toasts.push({ id, message, tone });
	setTimeout(() => dismiss(id), ms);
}

export function dismiss(id: number) {
	const i = toasts.findIndex((t) => t.id === id);
	if (i !== -1) toasts.splice(i, 1);
}
