"use client";

import { Num, T, useGT } from "gt-next";
import Image from "next/image";
import { useRef, useState } from "react";
import { useScroller } from "@/components/motion/SmoothScroll";
import TransitionLink from "@/components/motion/TransitionLink";
import { DESKTOP, gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export interface WorkCard {
	slug: string;
	name: string;
	image: string;
	stack: string[];
	summary: string | null;
}

/**
 * On a desktop with motion allowed, the section pins and each project wipes up
 * over the last. Everywhere else it is a plain list of the same cards.
 */
export default function SelectedWork({ projects, total }: { projects: WorkCard[]; total: number }) {
	const t = useGT();
	const scroller = useScroller();
	const root = useRef<HTMLElement>(null);
	const trigger = useRef<ScrollTrigger | null>(null);
	const [pinned, setPinned] = useState(false);
	const [active, setActive] = useState(0);
	const steps = projects.length - 1;

	useGSAP(
		() => {
			const section = root.current;
			if (!section || steps < 1) return;
			const mm = gsap.matchMedia();
			mm.add(
				`${DESKTOP} and (min-height: 35rem) and ${MOTION_OK}`,
				() => {
					// Set here as well as in state, so the layout is right before anything is measured.
					section.dataset.pinned = "true";
					setPinned(true);
					const cards = gsap.utils.toArray<HTMLElement>(".work-card", section);
					const timeline = gsap.timeline({ defaults: { ease: "none", duration: 1 } });
					cards.slice(1).forEach((card, i) => {
						timeline
							.fromTo(card, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, i)
							.fromTo(card.querySelector("img"), { yPercent: 18, scale: 1.12 }, { yPercent: 0, scale: 1 }, i)
							.to(cards[i], { yPercent: -10 }, i);
					});
					trigger.current = ScrollTrigger.create({
						animation: timeline,
						trigger: section,
						start: "top top",
						end: () => `+=${window.innerHeight * 0.75 * steps}`,
						pin: true,
						scrub: 0.4,
						snap: { snapTo: 1 / steps, duration: { min: 0.15, max: 0.45 }, ease: "power2.inOut" },
						invalidateOnRefresh: true,
						onUpdate: (self) => setActive(Math.round(self.progress * steps)),
					});
					return () => {
						trigger.current = null;
						section.dataset.pinned = "false";
						setPinned(false);
						setActive(0);
					};
				},
				section,
			);
		},
		{ scope: root, dependencies: [steps] },
	);

	function show(index: number) {
		const st = trigger.current;
		if (st) scroller.to(st.start + ((st.end - st.start) * index) / steps);
	}

	return (
		// Pinning moves the section into a spacer. This wrapper stays put, so React always finds its siblings.
		<div>
		<section ref={root} aria-label={t`Selected work`} data-pinned={pinned}>
			<div className="work-frame frame border-rule py-18 lg:border-b lg:py-20">
				<div className="flex flex-col gap-7 lg:grid lg:grid-cols-12 lg:gap-0">
					<div className="flex flex-col justify-between gap-10 border-seam bg-ground px-2 lg:col-span-4 lg:border-s lg:ps-3 lg:pe-6 lg:not-in-data-[pinned=true]:sticky lg:not-in-data-[pinned=true]:top-20 lg:not-in-data-[pinned=true]:self-start">
						<h2 className="text-section font-bold">
							<T>Selected work</T>
						</h2>
						{pinned && (
							<ol className="work-names flex flex-col gap-2.5">
								{projects.map((p, i) => (
									<li key={p.slug}>
										<button
											type="button"
											onClick={() => show(i)}
											aria-current={i === active ? "step" : undefined}
											className={cn(
												"flex min-h-10 items-center text-start text-[clamp(1.25rem,1.95cqw,1.75rem)] leading-tight tracking-tight transition-colors duration-300",
												i === active ? "font-bold text-fg" : "font-medium text-muted hover:text-fg",
											)}
										>
											<span
												aria-hidden
												className={cn(
													"me-3.5 h-7.5 w-3.5 shrink-0 origin-bottom bg-signal transition-[scale,margin] duration-500",
													i === active ? "scale-y-100" : "-ms-7 scale-y-0",
												)}
											/>
											{p.name}
										</button>
									</li>
								))}
							</ol>
						)}
						<TransitionLink href="/projects" className="link self-start font-semibold max-lg:hidden">
							<T>
								See all <Num>{total}</Num> projects
							</T>
						</TransitionLink>
					</div>
					<div className="work-stage flex flex-col gap-7 lg:col-span-8">
						{projects.map((p, i) => (
							<article
								key={p.slug}
								className="work-card flex flex-col bg-raised"
								inert={pinned && i !== active}
							>
								<TransitionLink
									href={`/projects/${p.slug}`}
									tabIndex={-1}
									aria-hidden
									className="work-shot relative block aspect-video overflow-hidden bg-raised"
								>
									<Image
										src={p.image}
										alt=""
										fill
										sizes="(min-width: 64rem) 62vw, 100vw"
										className="object-cover object-top"
									/>
								</TransitionLink>
								<div className="flex shrink-0 flex-col gap-1.5 px-2.5 pt-4 pb-5 lg:min-h-51 lg:flex-row lg:gap-0 lg:p-0">
									<div className="flex flex-col justify-between gap-3 lg:w-5/8 lg:p-7 lg:ps-6">
										<div className="flex flex-col gap-3">
											<h3 className="text-2xl font-bold tracking-tight lg:text-title">{p.name}</h3>
											{p.summary && <p className="max-w-[46ch] text-muted">{p.summary}</p>}
										</div>
										<TransitionLink
											href={`/projects/${p.slug}`}
											aria-label={t`Read the case study: ${{ name: p.name }}`}
											className="link self-start font-semibold"
										>
											<T>Read the case study</T>
										</TransitionLink>
									</div>
									<ul className="flex flex-wrap gap-x-4 font-mono text-label max-lg:order-first max-lg:hidden lg:w-3/8 lg:flex-col lg:py-8 lg:ps-3">
										{p.stack.slice(0, 5).map((s) => (
											<li key={s}>{s}</li>
										))}
									</ul>
								</div>
							</article>
						))}
					</div>
					<TransitionLink href="/projects" className="link self-start px-2 font-semibold lg:hidden">
						<T>
							See all <Num>{total}</Num> projects
						</T>
					</TransitionLink>
				</div>
			</div>
		</section>
		</div>
	);
}
