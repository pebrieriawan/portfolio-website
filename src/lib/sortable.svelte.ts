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
	/** Saves the new order. When it answers false, the items go back to the last saved order. */
	onend: (items: T[]) => Promise<boolean>;
	/** 'y' for lists (default), 'xy' for grids that wrap. */
	axis?: 'y' | 'xy';
}

export class Sortable<T> {
	dragging = $state<number | null>(null);

	#ghost: HTMLElement | null = null;
	#offset = { x: 0, y: 0 };
	#size = { width: 0, height: 0 };
	/** The middle of every place in the list, from its top left corner. */
	#places: { x: number; y: number }[] = [];
	#before = '';
	/** The last order that was saved, and which save it came from. */
	#saved: (string | number)[] = [];
	#savedBy = 0;
	#saves = 0;
	#waiting = 0;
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

	/** Before a move, the list shows the saved order unless an earlier move is still being saved. */
	#remember() {
		if (!this.#waiting) this.#saved = this.#opts.items().map(this.#opts.key);
	}

	async #save() {
		const items = this.#opts.items();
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

	/** Puts the items in the saved order. Items added since then stay at the end. */
	#restore() {
		if (this.#waiting || this.dragging !== null) return;
		const place = (item: T) => {
			const i = this.#saved.indexOf(this.#opts.key(item));
			return i === -1 ? Infinity : i;
		};
		const items = [...this.#opts.items()].sort((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));
		if (items.map(this.#opts.key).join(',') !== this.#order()) this.#opts.set(items);
	}

	start = (e: PointerEvent, index: number) => {
		if (e.button !== 0) return;
		e.preventDefault();
		const container = this.#opts.container();
		const elements = this.#elements();
		const el = elements[index];
		if (!container || !el) return;
		const rect = el.getBoundingClientRect();
		this.#remember();
		this.#before = this.#order();
		this.#offset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
		this.#size = { width: rect.width, height: rect.height };
		// Read once, from the layout: getBoundingClientRect follows items that are still gliding
		// to a new place, and badges wrap differently after every move.
		this.#places = elements.map((item) => ({
			x: item.offsetLeft - container.offsetLeft + item.offsetWidth / 2,
			y: item.offsetTop - container.offsetTop + item.offsetHeight / 2
		}));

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
		if (!box) return;
		const { width, height } = this.#size;
		let left = e.clientX - this.#offset.x;
		let top = e.clientY - this.#offset.y;
		// Keep the lifted copy inside the card.
		if (this.#opts.axis !== 'xy') left = box.left;
		left = clamp(left, box.left, box.right - width);
		top = clamp(top, box.top, box.bottom - height);
		this.#ghost.style.left = `${left}px`;
		this.#ghost.style.top = `${top}px`;

		// Drop where the middle of the lifted copy is.
		const cx = left - box.left + width / 2;
		const cy = top - box.top + height / 2;
		let nearest = this.dragging;
		let best = Infinity;
		this.#places.forEach((place, i) => {
			const d = Math.hypot(cx - place.x, cy - place.y);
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
		if (this.#order() !== this.#before) this.#save();
		else this.#restore();
	};

	/** Arrow keys on a drag handle move the item one place. */
	keydown = (e: KeyboardEvent, index: number) => {
		const delta = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : 0;
		if (!delta) return;
		const to = index + delta;
		if (to < 0 || to >= this.#opts.items().length) return;
		e.preventDefault();
		this.#remember();
		this.#moveItem(index, to);
		this.dragging = null;
		this.#save();
		// Keep focus on the handle that moved.
		requestAnimationFrame(() => this.#elements()[to]?.querySelector<HTMLElement>('[data-sort-handle]')?.focus());
	};
}

function clamp(value: number, min: number, max: number) {
	return Math.max(min, Math.min(value, Math.max(min, max)));
}
