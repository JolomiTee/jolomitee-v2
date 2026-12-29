/**
 * Content the live dataset does not hold yet. Each list stands in only until
 * the matching Sanity documents exist; after the migration Sanity wins.
 */

/** Order of the pinned section on the home page. */
export const FEATURED_SLUGS = [
	"zikorahms",
	"afren-ai",
	"distress-sales",
	"marathona",
	"question-box",
	"rediscord",
];

export type ExperienceKind = "work" | "training" | "education";

/** How the old, untyped experience entries are sorted, by slug. `null` leaves one out. */
export const LEGACY_EXPERIENCE: Record<string, { kind: ExperienceKind; name: string } | null> = {
	"marathona-abirom-concept-limited": { kind: "work", name: "Marathona Abirom Concept" },
	roxstein: { kind: "work", name: "Roxstein" },
	"cedarwit-technologies": { kind: "work", name: "CedarWit Technologies" },
	"williams-synergies-limited": { kind: "work", name: "Williams Synergies" },
	"adesther-global-web-services": { kind: "work", name: "Adesther Global Web Services" },
	zepama: { kind: "work", name: "Zepama" },
	"altschool-school-of-engineering-backend-engineering": {
		kind: "training",
		name: "AltSchool Africa, backend engineering",
	},
	"alx-t-udacity-fullstack-development": { kind: "training", name: "ALX-T Udacity, full-stack development" },
	"zuri-part-time-frontend-web-development-internship-html-css-js": {
		kind: "training",
		name: "Zuri, frontend internship",
	},
	"side-hustle-frontend-web-development-internship-html-css-js": {
		kind: "training",
		name: "Side Hustle, frontend internship",
	},
	"hospital-management-system": null,
	"greenbarter-currency-exchange-frontend-development-team-lead": null,
	"revinance-frontend-development-team-lead": null,
	"udemy-fullstack-development-course": null,
	"side-hustle-frontend-web-development-internship-reactjs": null,
	"side-hustle-app-development-internship": null,
	"self-assisted-learning-and-training": null,
};

export const EDUCATION = {
	id: "futa",
	kind: "education" as const,
	name: "Federal University of Technology Akure",
	start: "2017-01-01",
	end: "2024-01-31",
};

export const CLIENTS = [
	{ name: "Williams Synergies", link: "https://williamssynergy.com/about.html" },
	{ name: "Adesther Global Web Services", link: "https://www.adesther.com.ng" },
	{ name: "Zepama", link: "https://zepama.com" },
	{ name: "CedarWit Technologies", link: "https://cedarwittechnologies.com/" },
	{ name: "Netflash", link: "https://netflash.ch" },
	{ name: "GeoAnalTech", link: "https://geoanaltech.org/" },
	{ name: "Pro Bueno Afri", link: "https://www.probuenoafriltd.com/" },
	{ name: "Marathona Abirom", link: "https://www.marathona.com" },
];

export type SkillGroup = "interface" | "data" | "backend" | "services";

export const SKILLS: Record<SkillGroup, string[]> = {
	interface: ["React", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
	data: ["TanStack Query", "Zustand", "Firebase", "Sanity"],
	backend: ["Node.js", "Express", "MongoDB", "Socket.io"],
	services: ["Vercel AI SDK", "Clerk", "Stripe", "Cloudinary"],
};

/** Product names as their makers write them, for tags typed differently in Sanity. */
export const TAG_NAMES: Record<string, string> = {
	nextjs: "Next.js",
	typescript: "TypeScript",
	tailwindcss: "Tailwind CSS",
	"shadcn-ui": "shadcn/ui",
	"tanstack-query": "TanStack Query",
	"tanstack-table": "TanStack Table",
	"sanity-io": "Sanity",
	nodejs: "Node.js",
	"clerk-auth": "Clerk",
	"resend-mail": "Resend",
	"prisma-orm": "Prisma",
};

/** Tags that name a technology. The rest describe the kind of project. */
export const STACK_TAGS = new Set([
	"bootstrap", "clerk-auth", "cloudinary", "css", "express", "firebase", "framer-motion",
	"javascript", "laravel", "material-ui", "mongodb", "nextjs", "nodejs", "payload-cms", "paystack",
	"postgresql", "prisma-orm", "react", "resend-mail", "sanity-io", "shadcn-ui",
	"socket-io", "stripe", "syncfusion", "tailwindcss", "tanstack-query", "tanstack-table", "typescript", "upstash", "vercel-ai-sdk", "zustand",
]);
