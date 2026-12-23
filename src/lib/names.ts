/**
 * The name to greet someone with: the nickname, or else the first word longer than one
 * letter, as in "I Kadek" -> "Kadek".
 */
export function callName(nickname: string, fullName: string): string {
	const words = fullName.split(/\s+/).filter(Boolean);
	return nickname || (words.find((w) => w.replace(/\W/g, '').length !== 1) ?? words[0] ?? '');
}
