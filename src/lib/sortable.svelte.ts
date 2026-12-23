/**
 * Drag to reorder with a pointer (mouse, touch, pen) or the keyboard.
 * Items are elements with [data-sort-item] inside the container. While
 * dragging, a lifted copy follows the pointer and the item's own place
 * shows as a drop slot; animate:flip on the items moves the others.
 * The lifted copy stays inside the container: lists move up and down
 * only, grids (axis 'xy') move both ways.
 */
export interface SortableOptions<T> {
	items: () => T[];
	set: (items: T[]) => void;
	key: (item: T) => string | number;
	container: () => HTMLElement | undefined;
	onend: (items: T[]) => void;
	/** 'y' for lists (default), 'xy' for grids that wrap. */
	axis?: 'y' | 'xy';
}

export class Sortable<T> {
	dragging = $state<number | null>(null);

	#ghost: HTMLElement | null = null;
	#offset = { x: 0, y: 0 };
	#size = { width: 0, height: 0 };
	#before = '';
	#opts: SortableOptions<T>;

	constructor(opts: SortableOptions<T>) {
		this.#opts = opts;
	}

	#elements() {
		return [...(this.#opts.container()?.querySelectorAll<HTMLElement>('[data-sort-item]') ?? [])];
	}

	#order() {
		return this.#opts.items().map(this.#opts.key).join(',');
	}

	start = (e: PointerEvent, index: number) => {
		if (e.button !== 0) return;
		e.preventDefault();
		const el = this.#elements()[index];
		if (!el) return;
		const rect = el.getBoundingClientRect();
		this.#before = this.#order();
		this.#offset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
		this.#size = { width: rect.width, height: rect.height };

		const ghost = el.cloneNode(true) as HTMLElement;
		ghost.removeAttribute('data-sort-item');
		ghost.classList.add('sort-ghost');
		Object.assign(ghost.style, {
			width: `${rect.width}px`,
			height: `${rect.height}px`,
			left: `${rect.left}px`,
			top: `${rect.top}px`
		});
		document.body.appendChild(ghost);
		this.#ghost = ghost;
		this.dragging = index;
		document.body.classList.add('is-sorting');

		window.addEventListener('pointermove', this.#move);
		window.addEventListener('pointerup', this.#end);
		window.addEventListener('pointercancel', this.#end);
	};

	#move = (e: PointerEvent) => {
		if (this.dragging === null || !this.#ghost) return;
		const box = this.#opts.container()?.getBoundingClientRect();
		const { width, height } = this.#size;
		let left = e.clientX - this.#offset.x;
		let top = e.clientY - this.#offset.y;
		if (box) {
			// Keep the lifted copy inside the card.
			if (this.#opts.axis !== 'xy') left = box.left;
			left = clamp(left, box.left, box.right - width);
			top = clamp(top, box.top, box.bottom - height);
		}
		this.#ghost.style.left = `${left}px`;
		this.#ghost.style.top = `${top}px`;

		// Drop where the middle of the lifted copy is.
		const cx = left + width / 2;
		const cy = top + height / 2;
		let nearest = this.dragging;
		let best = Infinity;
		this.#elements().forEach((el, i) => {
			const r = el.getBoundingClientRect();
			const d = Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2));
			if (d < best) {
				best = d;
				nearest = i;
			}
		});
		if (nearest !== this.dragging) this.#moveItem(this.dragging, nearest);
	};

	#moveItem(from: number, to: number) {
		const items = [...this.#opts.items()];
		const [item] = items.splice(from, 1);
		items.splice(to, 0, item);
		this.#opts.set(items);
		this.dragging = to;
	}

	#end = () => {
		window.removeEventListener('pointermove', this.#move);
		window.removeEventListener('pointerup', this.#end);
		window.removeEventListener('pointercancel', this.#end);
		this.#ghost?.remove();
		this.#ghost = null;
		this.dragging = null;
		document.body.classList.remove('is-sorting');
		if (this.#order() !== this.#before) this.#opts.onend(this.#opts.items());
	};

	/** Arrow keys on a drag handle move the item one place. */
	keydown = (e: KeyboardEvent, index: number) => {
		const delta = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : 0;
		if (!delta) return;
		const to = index + delta;
		if (to < 0 || to >= this.#opts.items().length) return;
		e.preventDefault();
		this.#moveItem(index, to);
		this.dragging = null;
		this.#opts.onend(this.#opts.items());
		// Keep focus on the handle that moved.
		requestAnimationFrame(() => this.#elements()[to]?.querySelector<HTMLElement>('[data-sort-handle]')?.focus());
	};
}

function clamp(value: number, min: number, max: number) {
	return Math.max(min, Math.min(value, Math.max(min, max)));
}
