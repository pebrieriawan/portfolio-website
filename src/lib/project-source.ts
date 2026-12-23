/** A project's link points to GitHub (imported or a repo link) or to its own website. */
export function isGithubUrl(url: string) {
	return /^https?:\/\/(www\.)?github\.com\//i.test(url.trim());
}
