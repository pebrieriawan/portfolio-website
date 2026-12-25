type Fields = Record<string, unknown>;

const isGroup = (value: unknown): value is Fields => typeof value === 'object' && value !== null;

/**
 * Leaves out the fields that haven't changed since the last save, so saving in one tab
 * doesn't bring back old text over a change from another. The server keeps what's left out.
 */
export function onlyChanged(form: FormData, values: Fields, saved: Fields) {
	for (const [key, value] of Object.entries(values)) {
		if (isGroup(value)) onlyChanged(form, value, saved[key] as Fields);
		else if (value === saved[key]) form.delete(key);
	}
}

/** The fields after a save: what the server has now, plus anything typed while it was saving. */
export function afterSave<T>(values: T, sent: T, saved: T): T {
	if (!isGroup(saved)) return values === sent ? saved : values;
	const [now, before] = [values as Fields, sent as Fields];
	return Object.fromEntries(Object.entries(saved).map(([key, value]) => [key, afterSave(now[key], before[key], value)])) as T;
}
