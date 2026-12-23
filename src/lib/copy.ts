/**
 * Copies text. The clipboard API only works over https and on localhost, so a page
 * opened from a phone by its network address uses the older way. Throws if neither works.
 */
export async function copyText(text: string) {
	if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
	const before = document.activeElement as HTMLElement | null;
	const area = document.createElement('textarea');
	area.value = text;
	area.readOnly = true;
	// 16px keeps iPhones from zooming in.
	area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
	document.body.appendChild(area);
	area.focus({ preventScroll: true });
	area.setSelectionRange(0, text.length);
	const ok = document.execCommand('copy');
	area.remove();
	before?.focus?.({ preventScroll: true });
	if (!ok) throw new Error('Copy was blocked');
}
