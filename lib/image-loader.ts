"use client";

/**
 * Sanity's CDN resizes and converts its own images, so browsers ask it directly
 * and the site's server never has to. Local images are already the right size.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
	if (!src.startsWith("https://cdn.sanity.io/")) return src;
	const url = new URL(src);
	url.searchParams.set("auto", "format");
	url.searchParams.set("fit", "max");
	url.searchParams.set("w", String(width));
	url.searchParams.set("q", String(quality ?? 75));
	return url.href;
}
