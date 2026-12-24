import { getGT, getLocale } from "gt-next/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import PageTitle from "@/components/layout/PageTitle";
import PageMotion from "@/components/motion/PageMotion";
import Archive, { FilteredArchive } from "@/components/work/Archive";
import { getProjects } from "@/lib/content";
import { alternates } from "@/lib/site";
import { urlFor } from "@/sanity/lib/image";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getGT();
	return {
		title: t`Work`,
		description: t`Every project I have built, searchable by name and technology.`,
		alternates: alternates("/projects", await getLocale()),
	};
}

export default async function Page() {
	const t = await getGT();
	const items = (await getProjects()).map((p) => ({
		slug: p.slug,
		name: p.name,
		image: urlFor(p.image).url(),
		stack: p.stack.map((s) => s.label),
		tags: p.tags,
	}));
	return (
		<PageMotion>
			<PageTitle text={t`Work`} />
			{/* The full list is in the HTML; filters from the URL apply in the browser. */}
			<Suspense fallback={<Archive projects={items} />}>
				<FilteredArchive projects={items} />
			</Suspense>
		</PageMotion>
	);
}
