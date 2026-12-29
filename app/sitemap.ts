import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";
import { LOCALES, localePath, SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const projects = await getProjects();
	const paths = ["/", "/projects", "/resume", ...projects.map((p) => `/projects/${p.slug}`)];
	const absolute = (path: string, locale: string) => new URL(localePath(path, locale), SITE_URL).href;
	return paths.map((path) => ({
		url: absolute(path, "en"),
		alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l.code, absolute(path, l.code)])) },
	}));
}
