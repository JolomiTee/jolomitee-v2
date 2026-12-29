import { T } from "gt-next";
import { getGT, getLocale } from "gt-next/server";
import type { Metadata } from "next";
import PageTitle, { actionBar } from "@/components/layout/PageTitle";
import PageMotion from "@/components/motion/PageMotion";
import { type Experience, getExperience, getSiteSettings } from "@/lib/content";
import { monthYear } from "@/lib/dates";
import { alternates } from "@/lib/site";
import { translateOptional } from "@/lib/translate-content";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getGT();
	return {
		title: t`Resume`,
		description: t`Where I have worked, trained and studied, with a PDF to download.`,
		alternates: alternates("/resume", await getLocale()),
	};
}

export default async function Page() {
	const t = await getGT();
	const [entries, settings] = await Promise.all([getExperience(), getSiteSettings()]);
	const of = (kind: Experience["kind"]) => entries.filter((e) => e.kind === kind);
	return (
		<PageMotion>
			<PageTitle text={t`Resume`}>
				<a href={settings.resume} target="_blank" rel="noopener noreferrer" className={actionBar}>
					<T>Download PDF</T>
				</a>
			</PageTitle>
			<Group title={<T context="Paid jobs, a heading on a resume">Work</T>} entries={of("work")} />
			<Group title={<T>Training</T>} entries={of("training")} />
			<Group title={<T>Education</T>} entries={of("education")} />
			<div className="h-18 lg:h-24" />
		</PageMotion>
	);
}

async function Group({ title, entries }: { title: React.ReactNode; entries: Experience[] }) {
	if (!entries.length) return null;
	const t = await getGT();
	const locale = await getLocale();
	const now = t`now`;
	// Job titles stay as written: machine translations of them are clumsy and guess a gender.
	const descriptions = await Promise.all(entries.map((e) => translateOptional(e.description)));
	return (
		<section className="frame">
			<div className="border-rule pt-12 lg:grid lg:grid-cols-12 lg:border-b lg:py-14">
				<h2 data-split className="border-b border-rule px-2 pb-3 text-title font-bold lg:col-span-3 lg:border-0 lg:ps-3 lg:text-[2.5rem]">
					{title}
				</h2>
				<ol className="lg:col-span-9">
					{entries.map((e, i) => (
						<li key={e.id} data-rise className="border-b border-seam bg-ground px-2 py-4 lg:grid lg:grid-cols-9 lg:gap-y-2 lg:px-0 lg:py-4">
							<div className="lg:col-span-6 lg:ps-3 lg:pe-12">
								<h3 className="text-lead font-semibold tracking-tight lg:text-2xl">
									{e.link ? (
										<a href={e.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
											{e.name}
										</a>
									) : (
										e.name
									)}
								</h3>
								{e.role && <p lang="en" dir="auto" className="font-medium">{e.role}</p>}
							</div>
							<p className="font-mono text-label lg:col-span-3 lg:ps-3 lg:pt-1">
								{t`${{ start: monthYear(e.start, locale) }} to ${{ end: e.end ? monthYear(e.end, locale) : now }}`}
							</p>
							{descriptions[i] && <p className="max-w-[65ch] pt-2 text-muted lg:col-span-6 lg:ps-3 lg:pt-0">{descriptions[i]}</p>}
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
