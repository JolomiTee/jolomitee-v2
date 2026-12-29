export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://jolomitee-v2.vercel.app";

export const LOCALES = [
	{ code: "en", name: "English" },
	{ code: "es", name: "Español" },
	{ code: "fr", name: "Français" },
	{ code: "de", name: "Deutsch" },
	{ code: "it", name: "Italiano" },
	{ code: "ar", name: "العربية" },
	{ code: "zh", name: "中文" },
] as const;

export const DEFAULT_LOCALE = "en";

export const CONTACT = {
	name: "Jolomi Taiwo",
	email: "jolomitee@gmail.com",
	whatsapp: "https://wa.me/2349061603717",
	github: "https://github.com/JolomiTee",
	linkedin: "https://www.linkedin.com/in/jolomitee",
	x: "https://x.com/jolomitee",
	resume: "/files/Jolomi Taiwo Emmanuel - Resume 2025.pdf",
};

/** Month and day of the birthday, checked in Lagos time. */
export const BIRTHDAY = { month: 3, day: 4 };

/** Path as written in English: "/fr/projects" and "/projects" both give "/projects". */
export function stripLocale(pathname: string) {
	const [, first, ...rest] = pathname.split("/");
	return LOCALES.some((l) => l.code === first) ? `/${rest.join("/")}` : pathname;
}

export function localePath(path: string, locale: string) {
	const clean = path === "/" ? "" : path;
	return locale === DEFAULT_LOCALE ? clean || "/" : `/${locale}${clean}`;
}

/** Canonical and hreflang links for a page's metadata. */
export function alternates(path: string, locale: string) {
	return {
		canonical: localePath(path, locale),
		languages: {
			...Object.fromEntries(LOCALES.map((l) => [l.code, localePath(path, l.code)])),
			"x-default": localePath(path, DEFAULT_LOCALE),
		},
	};
}
