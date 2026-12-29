import "server-only";
import type { PortableTextBlock } from "@portabletext/react";
import groq from "groq";
import { cache } from "react";
import { sanityFetch } from "@/sanity/lib/client";
import {
	CLIENTS,
	EDUCATION,
	type ExperienceKind,
	FEATURED_SLUGS,
	LEGACY_EXPERIENCE,
	SKILLS,
	type SkillGroup,
	TAG_NAMES,
} from "./fallback-content";
import { CONTACT } from "./site";

export interface Tag {
	value: string;
	label: string;
}

export interface Project {
	slug: string;
	name: string;
	link: string | null;
	image: string;
	alt: string | null;
	tags: Tag[];
	/** The tags marked "This is a technology" in the studio. The rest describe the kind of project. */
	stack: Tag[];
	featured: boolean;
	summary: string | null;
}

export interface ProjectDetail extends Project {
	role: string | null;
	year: number | null;
	client: string | null;
	repo: string | null;
	body: PortableTextBlock[] | null;
	/** How people can see it: a public link, a demo on request, or neither. */
	access: "live" | "demo" | "none";
	video: { url: string; description: string | null } | null;
	gallery: { ref: string; alt: string | null; caption: string | null }[];
}

export interface Experience {
	id: string;
	kind: ExperienceKind;
	name: string;
	role: string | null;
	start: string;
	end: string | null;
	current: boolean;
	description: string | null;
	link: string | null;
}

const projectFields = groq`
	"slug": slug.current,
	"name": project_name,
	"link": project_link,
	"image": image.asset._ref,
	"alt": image.alt,
	"tags": tags[]->{ "value": value.current, label, "technology": is_technology },
	featured,
	order,
	summary
`;

type RawTag = Tag & { technology: boolean | null };

type RawProject = Omit<Project, "featured" | "stack" | "tags"> & {
	tags: (RawTag | null)[] | null;
	featured: boolean | null;
	order: number | null;
};

const tidyTag = ({ value, label }: RawTag): Tag => ({ value, label: TAG_NAMES[value] ?? label });

function tidyProject<T extends RawProject>(raw: T) {
	const tags = (raw.tags ?? []).filter((t): t is RawTag => Boolean(t?.value && t.label));
	return {
		...raw,
		name: raw.name.trim(),
		tags: tags.map(tidyTag),
		stack: tags.filter((t) => t.technology).map(tidyTag),
		featured: Boolean(raw.featured),
	};
}

export const getProjects = cache(async (): Promise<Project[]> => {
	const raw = await sanityFetch<RawProject[]>(
		groq`*[_type == "projects" && defined(slug.current) && defined(image.asset) && status != "hidden"]
			| order(coalesce(order, 999) asc, _createdAt desc) { ${projectFields} }`,
	);
	return raw.map(tidyProject);
});

export const getFeaturedProjects = cache(async () => {
	const projects = await getProjects();
	const chosen = projects.filter((p) => p.featured);
	if (chosen.length) return chosen;
	return FEATURED_SLUGS.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
});

export const getProject = cache(async (slug: string): Promise<ProjectDetail | null> => {
	const raw = await sanityFetch<(RawProject & Omit<ProjectDetail, keyof Project | "access"> & { access: ProjectDetail["access"] | null }) | null>(
		groq`*[_type == "projects" && slug.current == $slug && defined(image.asset) && status != "hidden"][0] {
			${projectFields},
			role, year, client, body,
			"repo": repo_link,
			access,
			"video": select(defined(video.asset) => { "url": video.asset->url, "description": video.description }),
			"gallery": coalesce(gallery[defined(asset)]{ "ref": asset._ref, alt, caption }, [])
		}`,
		{ slug },
	);
	if (!raw) return null;
	// Projects saved before this setting existed are live when they have a link.
	const access = raw.access ?? "live";
	return { ...tidyProject(raw), access: access === "live" && !raw.link ? "none" : access };
});

type RawExperience = Omit<Experience, "kind" | "name" | "current"> & {
	slug: string;
	company: string;
	kind: ExperienceKind | null;
	current: boolean | null;
};

const experienceFields = groq`
	"id": _id,
	"slug": slug.current,
	company, kind, role,
	"start": start_date,
	"end": end_date,
	"current": currently_working,
	"description": pt::text(description),
	"link": company_link
`;

export const getExperience = cache(async (): Promise<Experience[]> => {
	const { current, legacy } = await sanityFetch<{ current: RawExperience[]; legacy: RawExperience[] }>(groq`{
		"current": *[_type == "experience" && hidden != true] | order(start_date desc) { ${experienceFields} },
		"legacy": *[_type == "frontend_experience"] | order(start_date desc) { ${experienceFields} }
	}`);

	const finish = (e: RawExperience, kind: ExperienceKind, name: string): Experience => ({
		id: e.id,
		kind,
		name,
		role: e.role,
		start: e.start,
		end: e.end,
		current: Boolean(e.current) && !e.end,
		description: e.description?.trim() || null,
		link: e.link,
	});

	if (current.length) return current.map((e) => finish(e, e.kind ?? "work", e.company));

	const mapped = legacy.flatMap((e) => {
		const known = LEGACY_EXPERIENCE[e.slug];
		return known ? [finish(e, known.kind, known.name)] : [];
	});
	return [...mapped, { ...EDUCATION, role: null, current: false, description: null, link: null }];
});

export const getClients = cache(async () => {
	const clients = await sanityFetch<{ name: string; link: string | null }[]>(
		groq`*[_type == "client"] | order(coalesce(order, 999) asc, name asc) { name, link }`,
	);
	return clients.length ? clients : CLIENTS;
});

export const getSkills = cache(async (): Promise<Record<SkillGroup, string[]>> => {
	const skills = await sanityFetch<{ name: string; group: SkillGroup }[]>(
		groq`*[_type == "skill"] | order(coalesce(order, 999) asc, name asc) { name, group }`,
	);
	if (!skills.length) return SKILLS;
	const groups: Record<SkillGroup, string[]> = { interface: [], data: [], backend: [], services: [] };
	for (const s of skills) groups[s.group]?.push(s.name);
	return groups;
});

export interface SiteSettings {
	headline: string | null;
	bio: string | null;
	resume: string;
	email: string;
	whatsapp: string;
	linkedin: string;
	github: string;
	x: string;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
	const raw = await sanityFetch<(Partial<SiteSettings> & { resumeName?: string }) | null>(
		groq`*[_id == "siteSettings"][0] { headline, bio, "resume": resume.asset->url, "resumeName": resume.asset->originalFilename, email, whatsapp, linkedin, github, x }`,
	);
	// Anything left empty in Sanity keeps the value built into the site.
	return {
		headline: raw?.headline || null,
		bio: raw?.bio || null,
		// Sanity stores files under random names. "dl" downloads it under the name it was uploaded with.
		resume: raw?.resume ? `${raw.resume}?dl=${encodeURIComponent(raw.resumeName || "Jolomi Taiwo - Resume.pdf")}` : CONTACT.resume,
		email: raw?.email || CONTACT.email,
		whatsapp: raw?.whatsapp || CONTACT.whatsapp,
		linkedin: raw?.linkedin || CONTACT.linkedin,
		github: raw?.github || CONTACT.github,
		x: raw?.x || CONTACT.x,
	};
});
