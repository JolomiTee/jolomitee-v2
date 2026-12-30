import { T } from "gt-next";
import Image from "next/image";
import TransitionLink from "@/components/motion/TransitionLink";
import { getSiteSettings } from "@/lib/content";
import { translateOptional } from "@/lib/translate-content";
import portrait from "@/public/jolomi-headshot-448.webp";
import NameRow from "./Name";

const path =
	"flex min-h-41 flex-col justify-between gap-6 px-2.5 py-4 font-medium lg:col-span-3 lg:px-3 lg:pt-8 lg:pb-7 [&:hover_span]:underline";
const pathTitle = "text-[1.375rem] leading-tight font-semibold tracking-tight lg:text-title lg:leading-[1.08]";

export default async function Hero() {
	const settings = await getSiteSettings();
	const [headline, bio] = await Promise.all([translateOptional(settings.headline), translateOptional(settings.bio)]);
	return (
		<section data-hero className="frame">
			<h1 className="sr-only">Jolomi Taiwo</h1>
			<NameRow row="first" className="lg:border-b lg:border-seam" />
			<NameRow row="last" className="border-b border-rule">
				<div
					data-portrait
					data-intro
					className="ms-auto h-full w-[calc(var(--col)*2)] overflow-hidden"
				>
					<Image
						src={portrait}
						alt=""
						unoptimized
						loading="eager"
						placeholder="blur"
						className="h-full w-full object-cover"
					/>
				</div>
			</NameRow>
			<div className="border-rule lg:grid lg:min-h-72 lg:grid-cols-12 lg:border-b">
				<div className="flex flex-col justify-between gap-5 bg-ground px-2 pt-8 pb-10 border-seam lg:col-span-6 lg:border-s lg:ps-3 lg:pe-12 lg:pb-7">
					<p className="text-[1.875rem] leading-[1.15] font-medium tracking-tight lg:text-[2.5rem]">
						{headline ?? (
							<T>
								Full-stack developer in Abuja. I turn designs into fast,
								careful web products with Next.js and TypeScript.
							</T>
						)}
					</p>
					<p className="text-muted">
						{bio ?? (
							<T>
								Also a Mobile Development and Cybersecurity
								Enthusiast... <small>more on that soon</small>
							</T>
						)}
					</p>
				</div>
				<div className="grid grid-cols-2 lg:contents">
					<TransitionLink
						href="/resume"
						className={`${path} bg-ink text-chalk dark:bg-chalk dark:text-ink`}
					>
						<strong className={pathTitle}>
							<T>Hiring for a team?</T>
						</strong>
						<span>
							<T>Read my resume</T>
						</span>
					</TransitionLink>
					<a href="#contact" className={`${path} bg-raised`}>
						<strong className={pathTitle}>
							<T>Have a project in mind?</T>
						</strong>
						<span>
							<T>Tell me about it</T>
						</span>
					</a>
				</div>
			</div>
		</section>
	);
}
