import { fail } from '@sveltejs/kit';

const IMAGE_TYPES: Record<string, string> = {
	'image/png': 'png',
	'image/jpeg': 'jpg',
	'image/webp': 'webp',
	'image/svg+xml': 'svg'
};

export const MB = 1024 * 1024;

/** Whether the content is the kind of image its type says. */
function isImage(mime: string, data: Uint8Array) {
	const start = Buffer.from(data.subarray(0, 12)).toString('latin1');
	if (mime === 'image/png') return start.startsWith('\x89PNG');
	if (mime === 'image/jpeg') return start.startsWith('\xff\xd8\xff');
	if (mime === 'image/webp') return start.startsWith('RIFF') && start.endsWith('WEBP');
	return /<svg[\s>]/i.test(new TextDecoder().decode(data));
}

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
	if (mime.startsWith('image/') && !isImage(mime, data)) {
		return { error: fail(400, { message: "That file can't be opened as an image." }) };
	}
	return { file: { name: file.name || `upload.${IMAGE_TYPES[mime] ?? 'bin'}`, mime, data } };
}
