import { flushSync } from 'svelte';

/**
 * Drag to reorder with a pointer (mouse, touch, pen) or the keyboard.
 * Items are elements with [data-sort-item] right inside the container. A mouse
 * can grab an item anywhere but on its buttons and links; a finger uses the
 * handle ([data-sort-handle]), so the page still scrolls.
 *
 * While dragging, a lifted copy follows the pointer inside the container and
 * the others glide aside. The place left open is always the one closest to the
 * copy. The real order changes once, after the copy has landed.
 */
export interface SortableOptions<T> {
	items: () => T[];
	set: (items: T[]) => void;
	key: (item: T) => string | number;
	/** Saves the new order. When it answers false, the items go back to the last saved order. */
	onend: (items: T[]) => Promise<boolean>;
	/** 'y' for lists (default), 'xy' for items of any width that wrap. */
	axis?: 'y' | 'xy';
}

interface Point {
	x: number;
	y: number;
}

/** An item as it was measured when the drag started. */
interface Box extends Point {
	el: HTMLElement;
	key: string | number;
	width: number;
	height: number;
}

interface Drag {
	index: number;
	start: Point;
	pointer: Point;
	/** Where the pointer holds the copy, from its top left corner. */
	hold: Point;
	ghost: HTMLElement;
	item: Box;
	boxes: Box[];
	/** The container's padding, inner width and gap. */
	left: number;
	top: number;
	width: number;
	gap: number;
	frame: number;
	landing?: ReturnType<typeof setTimeout>;
}

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const GLIDE = 240;
const LAND = 220;
/** How much closer another place must be, so items don't flip back and forth. */
const STICKY = 8;
/** Pixels the pointer moves before a press becomes a drag. */
const SLOP = 4;
/** The page scrolls when the pointer is this close to the top bar or the bottom of the screen. */
const EDGE = 90;
const TOP_BAR = 64;
const SCROLL_SPEED = 900;

/** One sortable list. Use `attach` on the container and `keydown` on each handle. */
export class Sortable<T> {
	/** The item being dragged, by its place in the list. */
	dragging = $state<number | null>(null);

	#container: HTMLElement | null = null;
	#press: { index: number; start: Point } | null = null;
	#drag: Drag | null = null;
	/** Set while the real order catches up with what's already on screen. */
	#quiet = false;
	/** The last order that was saved, and which save it came from. */
	#saved: (string | number)[] = [];
	#savedBy = 0;
	#saves = 0;
	#waiting = 0;
	#opts: SortableOptions<T>;

	constructor(opts: SortableOptions<T>) {
		this.#opts = opts;
	}

	/** For animate:flip, so arrow keys and a failed save move items the same way. */
	get glide() {
		return { duration: this.#quiet || reducedMotion() ? 0 : GLIDE, easing: easeOut };
	}

	/** Goes on the element that holds the items. */
	attach = (container: HTMLElement) => {
		this.#container = container;
		container.addEventListener('pointerdown', this.#down);
		return () => {
			container.removeEventListener('pointerdown', this.#down);
			this.#stopListening();
			if (this.#drag) this.#clear(this.#drag);
			this.#drag = this.#press = null;
			this.#container = null;
		};
	};

	#elements() {
		return [...(this.#container?.querySelectorAll<HTMLElement>(':scope > [data-sort-item]') ?? [])];
	}

	/** Before a move, the list shows the saved order unless an earlier move is still being saved. */
	#remember() {
		if (!this.#waiting) this.#saved = this.#opts.items().map(this.#opts.key);
	}

	/** The items in the order of these keys. Items without a key in the list stay at the end. */
	#sorted(keys: (string | number)[]) {
		const place = (item: T) => {
			const i = keys.indexOf(this.#opts.key(item));
			return i === -1 ? Infinity : i;
		};
		return [...this.#opts.items()].sort((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));
	}

	#same(items: T[]) {
		const now = this.#opts.items();
		return items.every((item, i) => this.#opts.key(item) === this.#opts.key(now[i]));
	}

	async #save(items: T[]) {
		const id = ++this.#saves;
		this.#waiting++;
		const ok = await this.#opts.onend(items);
		this.#waiting--;
		if (ok && id > this.#savedBy) {
			this.#savedBy = id;
			this.#saved = items.map(this.#opts.key);
		}
		this.#restore();
	}

	/** Puts the items in the saved order. */
	#restore() {
		if (this.#waiting || this.#drag) return;
		const items = this.#sorted(this.#saved);
		if (!this.#same(items)) this.#opts.set(items);
	}

	#down = (e: PointerEvent) => {
		if (e.button !== 0 || this.#press) return;
		const target = e.target as Element;
		const el = target.closest<HTMLElement>('[data-sort-item]');
		if (!el) return;
		if (!target.closest('[data-sort-handle]') && (e.pointerType !== 'mouse' || target.closest('a, button, input'))) return;
		e.preventDefault();
		// The last copy may still be on its way to its place.
		this.#land();
		const index = this.#elements().indexOf(el);
		if (index === -1) return;
		this.#press = { index, start: { x: e.clientX, y: e.clientY } };
		window.addEventListener('pointermove', this.#move);
		window.addEventListener('pointerup', this.#up);
		window.addEventListener('pointercancel', this.#up);
	};

	#stopListening() {
		window.removeEventListener('pointermove', this.#move);
		window.removeEventListener('pointerup', this.#up);
		window.removeEventListener('pointercancel', this.#up);
	}

	#lift(index: number, start: Point) {
		const container = this.#container;
		const items = this.#opts.items();
		const elements = this.#elements();
		if (!container || elements.length !== items.length) return;
		this.#remember();
		for (const el of elements) for (const a of el.getAnimations()) a.finish();
		const wraps = this.#opts.axis === 'xy';
		// The last row has no line under it, but any row can be last while dragging.
		if (!wraps) for (const el of elements) el.style.borderBottom = '1px solid var(--border-default)';

		const style = getComputedStyle(container);
		const left = parseFloat(style.paddingLeft);
		const top = parseFloat(style.paddingTop);
		const outer = container.getBoundingClientRect();
		const boxes = elements.map((el, i): Box => {
			const r = el.getBoundingClientRect();
			const x = r.left - outer.left - left;
			const y = r.top - outer.top - top;
			return { el, key: this.#opts.key(items[i]), x, y, width: r.width, height: r.height };
		});
		const item = boxes[index];
		const rect = item.el.getBoundingClientRect();

		const ghost = item.el.cloneNode(true) as HTMLElement;
		ghost.removeAttribute('data-sort-item');
		ghost.inert = true;
		ghost.classList.add('sort-ghost');
		if (!wraps) ghost.classList.add('sort-ghost-row');
		Object.assign(ghost.style, {
			width: `${rect.width}px`,
			height: `${rect.height}px`,
			left: `${rect.left}px`,
			top: `${rect.top}px`
		});
		document.body.appendChild(ghost);
		document.body.classList.add('is-sorting');

		this.#drag = {
			index,
			start,
			pointer: start,
			hold: { x: start.x - rect.left, y: start.y - rect.top },
			ghost,
			item,
			boxes,
			left,
			top,
			width: outer.width - left - parseFloat(style.paddingRight),
			gap: wraps ? parseFloat(style.columnGap) || 0 : 0,
			frame: 0
		};
		this.dragging = index;
		if (!reducedMotion()) for (const box of boxes) box.el.style.transition = `transform ${GLIDE}ms ${EASE}`;
		this.#show(this.#drag);
		this.#drag.frame = requestAnimationFrame((now) => this.#scroll(now, now));
	}

	/** Where every box sits when they are in this order. */
	#layout(d: Drag, boxes: Box[]): Point[] {
		const wraps = this.#opts.axis === 'xy';
		let x = 0;
		let y = 0;
		return boxes.map((box) => {
			if (!wraps) {
				const place = { x: 0, y };
				y += box.height;
				return place;
			}
			// Half a pixel of room, because widths are rarely whole numbers.
			if (x && x + box.width > d.width + 0.5) {
				x = 0;
				y += box.height + d.gap;
			}
			const place = { x, y };
			x += box.width + d.gap;
			return place;
		});
	}

	#show(d: Drag) {
		const places = this.#layout(d, d.boxes);
		d.boxes.forEach((box, i) => {
			box.el.style.transform = `translate(${places[i].x - box.x}px, ${places[i].y - box.y}px)`;
			if (this.#opts.axis !== 'xy') {
				box.el.style.borderBottomColor = i === d.boxes.length - 1 ? 'transparent' : 'var(--border-default)';
			}
		});
	}

	#move = (e: PointerEvent) => {
		const pointer = { x: e.clientX, y: e.clientY };
		if (!this.#drag) {
			const press = this.#press;
			if (!press || Math.hypot(pointer.x - press.start.x, pointer.y - press.start.y) < SLOP) return;
			this.#lift(press.index, press.start);
		}
		if (!this.#drag) return;
		this.#drag.pointer = pointer;
		this.#follow(this.#drag);
	};

	#follow(d: Drag) {
		const box = this.#container?.getBoundingClientRect();
		if (!box) return;
		const { width, height } = d.item;
		// Keep the lifted copy inside the card. Lists move up and down only.
		const wraps = this.#opts.axis === 'xy';
		const x = wraps ? clamp(d.pointer.x - d.hold.x, box.left + 8, box.right - width - 8) : box.left;
		const y = wraps
			? clamp(d.pointer.y - d.hold.y, box.top + 4, box.bottom - height - 4)
			: clamp(d.pointer.y - d.hold.y, box.top, box.bottom - height);
		d.ghost.style.left = `${x}px`;
		d.ghost.style.top = `${y}px`;

		// Try every place and open the one closest to the copy.
		const at = { x: x - box.left - d.left, y: y - box.top - d.top };
		const others = d.boxes.filter((b) => b !== d.item);
		const now = d.boxes.indexOf(d.item);
		let best = now;
		let closest = Infinity;
		let current = 0;
		for (let i = 0; i <= others.length; i++) {
			const place = this.#layout(d, others.toSpliced(i, 0, d.item))[i];
			const distance = Math.hypot(at.x - place.x, at.y - place.y);
			if (i === now) current = distance;
			if (distance < closest) {
				closest = distance;
				best = i;
			}
		}
		if (best === now || current - closest < STICKY) return;
		d.boxes = others.toSpliced(best, 0, d.item);
		this.#show(d);
	}

	/** Near the top or bottom of the screen the page scrolls along, faster closer to the edge. */
	#scroll(now: number, last: number) {
		const d = this.#drag;
		const box = this.#container?.getBoundingClientRect();
		if (!d || !box) return;
		const above = TOP_BAR + EDGE - d.pointer.y;
		const below = d.pointer.y - (window.innerHeight - EDGE);
		let speed = 0;
		if (above > 0 && box.top < TOP_BAR + 16) speed = -Math.min(1, above / EDGE);
		else if (below > 0 && box.bottom > window.innerHeight - 16) speed = Math.min(1, below / EDGE);
		if (speed) {
			const before = window.scrollY;
			const step = (speed * SCROLL_SPEED * Math.min(40, now - last)) / 1000;
			window.scrollBy({ top: step, behavior: 'instant' });
			if (window.scrollY !== before) this.#follow(d);
		}
		d.frame = requestAnimationFrame((next) => this.#scroll(next, now));
	}

	#up = () => {
		this.#stopListening();
		this.#press = null;
		const d = this.#drag;
		const box = this.#container?.getBoundingClientRect();
		if (!d || !box) return;
		cancelAnimationFrame(d.frame);
		document.body.classList.remove('is-sorting');

		const place = this.#layout(d, d.boxes)[d.boxes.indexOf(d.item)];
		const time = reducedMotion() ? 0 : LAND;
		d.ghost.classList.add('landing');
		Object.assign(d.ghost.style, {
			transition: `left ${time}ms ${EASE}, top ${time}ms ${EASE}, scale ${time}ms ease`,
			left: `${box.left + d.left + place.x}px`,
			top: `${box.top + d.top + place.y}px`
		});
		d.landing = setTimeout(() => this.#land(), Math.max(time, reducedMotion() ? 0 : GLIDE));

		const items = this.#sorted(d.boxes.map((b) => b.key));
		if (!this.#same(items)) this.#save(items);
	};

	/** The copy is in its place: the real order takes over, without anything moving on screen. */
	#land() {
		const d = this.#drag;
		if (!d) return;
		const items = this.#sorted(d.boxes.map((b) => b.key));
		this.#quiet = true;
		this.#clear(d);
		this.#drag = null;
		this.dragging = null;
		if (!this.#same(items)) this.#opts.set(items);
		flushSync();
		this.#quiet = false;
		this.#restore();
	}

	#clear(d: Drag) {
		clearTimeout(d.landing);
		cancelAnimationFrame(d.frame);
		d.ghost.remove();
		document.body.classList.remove('is-sorting');
		for (const { el } of d.boxes) {
			el.style.transition = el.style.transform = el.style.borderBottom = el.style.borderBottomColor = '';
		}
	}

	/** Arrow keys on a drag handle move the item one place. */
	keydown = (e: KeyboardEvent, index: number) => {
		const delta = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : 0;
		if (!delta) return;
		const to = index + delta;
		if (to < 0 || to >= this.#opts.items().length || this.#drag) return;
		e.preventDefault();
		this.#remember();
		const items = [...this.#opts.items()];
		items.splice(to, 0, ...items.splice(index, 1));
		this.#opts.set(items);
		this.#save(items);
		// Keep focus on the handle that moved.
		requestAnimationFrame(() => this.#elements()[to]?.querySelector<HTMLElement>('[data-sort-handle]')?.focus());
	};
}

function reducedMotion() {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Close to EASE, for animate:flip. */
function easeOut(t: number) {
	return 1 - (1 - t) ** 3;
}

function clamp(value: number, min: number, max: number) {
	return Math.max(min, Math.min(value, Math.max(min, max)));
}
