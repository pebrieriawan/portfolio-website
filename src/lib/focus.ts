import { tick } from 'svelte';

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled], [hidden], [type=hidden]), textarea, select, [tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside a window or menu that covers the page. */
export function trapTab(e: KeyboardEvent, panel: HTMLElement) {
	if (e.key !== 'Tab') return;
	const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
	if (!items.length) return;
	const [first, last] = [items[0], items[items.length - 1]];
	const now = document.activeElement;
	if (e.shiftKey ? now !== first && panel.contains(now) : now !== last && panel.contains(now)) return;
	e.preventDefault();
	(e.shiftKey ? last : first).focus();
}

let locks = 0;

/** Stops the page behind from scrolling, until every window that asked for it is closed. */
export function lockScroll() {
	if (++locks === 1) document.body.style.overflow = 'hidden';
	return () => {
		if (--locks === 0) document.body.style.overflow = '';
	};
}

/**
 * For a menu that covers the page. Focus moves in and stays in, Escape closes it, and focus
 * goes back to the button that opened it.
 */
export function coversPage(close: () => void) {
	return (node: HTMLElement) => {
		const opener = document.activeElement as HTMLElement | null;
		const unlock = lockScroll();
		(node.querySelector<HTMLElement>('[data-autofocus]') ?? node.querySelector<HTMLElement>(FOCUSABLE))?.focus({ preventScroll: true });
		const onkeydown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') close();
			else trapTab(e, node);
		};
		window.addEventListener('keydown', onkeydown);
		return () => {
			window.removeEventListener('keydown', onkeydown);
			unlock();
			// Unless something else took the focus meanwhile, such as a window opened from the menu.
			const now = document.activeElement;
			if (!now || now === document.body || node.contains(now)) opener?.focus?.({ preventScroll: true });
		};
	};
}

/** Takes you to the first field marked in red, which may be off the screen. */
export async function showFirstError() {
	await tick();
	const field = document.querySelector<HTMLElement>('[aria-invalid="true"]');
	field?.scrollIntoView({ block: 'center' });
	field?.focus({ preventScroll: true });
}

/** Arrow keys move between the choices of a radio group or tab list, and pick the next one. */
export function arrowKeys(node: HTMLElement) {
	const onkeydown = (e: KeyboardEvent) => {
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		if (!step) return;
		const items = [...node.querySelectorAll<HTMLElement>('[role="radio"], [role="tab"]')];
		const i = items.indexOf(document.activeElement as HTMLElement);
		if (i === -1) return;
		e.preventDefault();
		const next = items[(i + step + items.length) % items.length];
		next.focus();
		next.click();
	};
	node.addEventListener('keydown', onkeydown);
	return () => node.removeEventListener('keydown', onkeydown);
}
