import { getLocale } from "gt-next/server";
import type { Metadata } from "next";
import BirthdayMode from "@/components/home/BirthdayMode";
import Clients from "@/components/home/Clients";
import ExperienceTimeline from "@/components/home/ExperienceTimeline";
import Hero from "@/components/home/Hero";
import SelectedWork from "@/components/home/SelectedWork";
import Stack from "@/components/home/Stack";
import PageMotion from "@/components/motion/PageMotion";
import { getExperience, getFeaturedProjects, getProjects, getSiteSettings } from "@/lib/content";
import { alternates } from "@/lib/site";
import { translateOptional } from "@/lib/translate-content";
import { urlFor } from "@/sanity/lib/image";

export async function generateMetadata(): Promise<Metadata> {
	return { alternates: alternates("/", await getLocale()) };
}

export default async function Home() {
	const [featured, all, experience, { email }] = await Promise.all([
		getFeaturedProjects(),
		getProjects(),
		getExperience(),
		getSiteSettings(),
	]);
	const cards = await Promise.all(
		featured.map(async (p) => ({
			slug: p.slug,
			name: p.name,
			image: urlFor(p.image).url(),
			stack: p.stack.map((s) => s.label),
			summary: await translateOptional(p.summary),
		})),
	);
	return (
		<>
			<BirthdayMode email={email}>
				<PageMotion>
					<Hero />
				</PageMotion>
			</BirthdayMode>
			<SelectedWork projects={cards} total={all.length} />
			<PageMotion>
				<ExperienceTimeline entries={experience.filter((e) => e.kind === "work")} />
				<Stack />
				<Clients />
			</PageMotion>
		</>
	);
}
