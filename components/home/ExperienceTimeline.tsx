import { T } from "gt-next";
import { getGT, getLocale } from "gt-next/server";
import TransitionLink from "@/components/motion/TransitionLink";
import type { Experience } from "@/lib/content";
import { monthYear, timeline } from "@/lib/dates";

/** One column is half a year, so the bars show real overlaps and lengths. */
export default async function ExperienceTimeline({ entries }: { entries: Experience[] }) {
	if (!entries.length) return null;
	const locale = await getLocale();
	const t = await getGT();
	const { columns, bars } = timeline(entries);
	const now = t`now`;
	return (
		<section className="frame">
			<div className="border-rule py-18 lg:border-b lg:py-24">
				<div className="pb-5 lg:grid lg:min-h-22 lg:grid-cols-12 lg:items-end lg:pb-3">
					<h2 data-split className="ps-2 text-section font-bold lg:col-span-5 lg:ps-3">
						<T>Experience</T>
					</h2>
					<div aria-hidden className="hidden font-mono text-label lg:col-span-7 lg:flex">
						{columns.map((c) => (
							<span key={c} className="min-w-0 flex-1 ps-2">
								{new Intl.DateTimeFormat(locale, { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(c))}
							</span>
						))}
					</div>
				</div>
				<div data-rule className="h-px bg-rule" />
				<ol>
					{entries.map((e, i) => {
						const dates = t`${{ start: monthYear(e.start, locale) }} to ${{ end: e.end ? monthYear(e.end, locale) : now }}`;
						return (
							<li
								key={e.id}
								className="border-b border-seam bg-ground py-4 lg:grid lg:min-h-18 lg:grid-cols-12 lg:items-center lg:bg-transparent lg:py-0"
							>
								<div className="ps-2 lg:col-span-5 lg:ps-3">
									<h3 className="text-lead font-semibold tracking-tight lg:text-2xl">{e.name}</h3>
									<p className="pt-1 font-mono text-label lg:sr-only">{dates}</p>
								</div>
								<div aria-hidden title={dates} className="relative mt-2 h-3 lg:col-span-7 lg:mt-0 lg:h-6">
									<span
										data-bar
										className={`absolute inset-y-0 ${e.current ? "bg-signal" : "bg-fg"}`}
										style={{ insetInlineStart: `${bars[i].offset}%`, width: `${bars[i].width}%` }}
									/>
								</div>
							</li>
						);
					})}
				</ol>
				<TransitionLink href="/resume" className="link mt-8 ms-2 inline-block font-semibold lg:ms-3">
					<T>See training and education on my resume</T>
				</TransitionLink>
			</div>
		</section>
	);
}
