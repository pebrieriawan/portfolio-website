import { fail } from '@sveltejs/kit';

const IMAGE_TYPES: Record<string, string> = {
	'image/png': 'png',
	'image/jpeg': 'jpg',
	'image/webp': 'webp',
	'image/svg+xml': 'svg'
};

export const MB = 1024 * 1024;

/** Reads an uploaded file from a form and checks its type and size. */
export async function readUpload(
	form: FormData,
	field: string,
	opts: { types: string[]; maxBytes: number; label: string }
) {
	const file = form.get(field);
	const label = `${/^[aeiou]/i.test(opts.label) ? 'an' : 'a'} ${opts.label}`;
	if (!(file instanceof File) || file.size === 0) {
		return { error: fail(400, { message: `Choose ${label} to upload.` }) };
	}
	const mime = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
	if (!opts.types.includes(mime)) {
		return { error: fail(400, { message: `That file type isn't supported for ${label}.` }) };
	}
	if (file.size > opts.maxBytes) {
		return { error: fail(400, { message: `The ${opts.label} must be ${Math.round(opts.maxBytes / MB)} MB or smaller.` }) };
	}
	const data = new Uint8Array(await file.arrayBuffer());
	if (mime === 'application/pdf' && !(data[0] === 0x25 && data[1] === 0x50 && data[2] === 0x44 && data[3] === 0x46)) {
		return { error: fail(400, { message: "That file doesn't look like a PDF." }) };
	}
	return { file: { name: file.name || `upload.${IMAGE_TYPES[mime] ?? 'bin'}`, mime, data } };
}
