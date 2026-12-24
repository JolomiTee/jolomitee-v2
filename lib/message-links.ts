/** Links that open a message already written, so the site never sends anything itself. */
export function emailLink(to: string, subject: string, text: string) {
	// Email apps expect Windows line endings in a link.
	const body = text.replace(/\r?\n/g, "\r\n");
	return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function whatsappLink(chat: string, text: string) {
	return `${chat}${chat.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`;
}
