"use client";

import { useRef } from "react";
import { DESKTOP, gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Runs the scroll and entry animations for one page. Pages stay server
 * components and mark elements with data attributes:
 *
 *   data-split          heading or paragraph that rises line by line
 *   data-rise           element that slides up into place
 *   data-rule           hairline that draws from its start edge
 *   data-bar            timeline bar that grows from its start date
 *   data-parallax       image that drifts inside its frame
 *   data-column         solid "I" column of the name that grows from the baseline
 *   data-drawer         letters of the name that slide out from behind that column
 *   data-letter         name letter that sinks as the hero scrolls away
 *
 * Everything starts from the finished layout, so without scripts or with
 * reduced motion the page is simply complete.
 */
export default function PageMotion({ children, className }: { children: React.ReactNode; className?: string }) {
	const scope = useRef<HTMLDivElement>(null);

	useGSAP(
		(_, contextSafe) => {
			const root = scope.current;
			if (!root || !contextSafe) return;
			const rtl = document.documentElement.dir === "rtl";
			const start = rtl ? "right" : "left";
			const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-${name}]`, root);
			const mm = gsap.matchMedia();

			mm.add({ motion: MOTION_OK, desktop: DESKTOP }, (context) => {
				const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean };
				if (!motion) {
					if (all("intro").length) gsap.set(all("intro"), { opacity: 1, animation: "none" });
					return;
				}

				const letters = all("letter");
				if (letters.length) {
					// The orange columns stand up, then the name slides out from behind them in one move.
					// Not lazy: the starting positions must be in place before the next paint, or the finished name flashes.
					gsap
						.timeline({ defaults: { duration: 1.15, ease: "power4.inOut", lazy: false } })
						.from(all("column"), { scaleY: 0, duration: 0.6, ease: "expo.out" })
						.from(all("drawer"), { xPercent: (_, el: HTMLElement) => (el.dataset.drawer === "before" ? 101 : -101) }, 0.15)
						.from(all("portrait"), { clipPath: "inset(100% 0% 0% 0%)" }, 0.15);
					// From here on the script holds the hero back, not the stylesheet.
					document.documentElement.classList.add("intro-ready");

					// Leaving the hero: letters sink back behind their baselines at different speeds.
					if (desktop) {
						letters.forEach((letter, i) => {
							gsap.to(letter.parentElement, {
								yPercent: 14 + (i % 3) * 9,
								ease: "none",
								scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true },
							});
						});
					}
				}

				all("parallax").forEach((el) => {
					// Starts at rest, so the top of a screenshot is never cropped when the page opens.
					gsap.to(el, {
						yPercent: desktop ? 14 : 6,
						ease: "none",
						scrollTrigger: { trigger: el.parentElement, start: "top 25%", end: "bottom top", scrub: true },
					});
				});

				/*
				 * One-time reveals. Each element is prepared only as it comes into view,
				 * so a long page costs a phone nothing up front.
				 */
				const grow = { scaleX: 0, transformOrigin: `${start} center` };
				gsap.set([...all("rule"), ...all("bar")], grow);
				gsap.set(all("rise"), { y: 36, opacity: 0 });
				gsap.set(all("split"), { opacity: 0 });

				const reveal = contextSafe((els: HTMLElement[]) => {
					const having = (name: string) => els.filter((el) => el.hasAttribute(`data-${name}`));
					const lines = [...having("rule"), ...having("bar")];
					if (lines.length) gsap.to(lines, { scaleX: 1, duration: 1.15, ease: "expo.inOut", stagger: 0.06 });
					const rising = having("rise");
					if (rising.length) gsap.to(rising, { y: 0, opacity: 1, duration: 0.9, stagger: 0.06, clearProps: "transform" });
					// Lines, never characters: splitting Arabic by letter breaks the joins between them.
					having("split").forEach((el) => {
						gsap.set(el, { opacity: 1 });
						SplitText.create(el, {
							type: "lines",
							linesClass: "split-line",
							mask: "lines",
							onSplit: (self) =>
								// Put the plain text back afterwards, so it wraps normally when the window changes.
								gsap.from(self.lines, { yPercent: 110, duration: 1, stagger: 0.08, onComplete: () => self.revert() }),
						});
					});
				});

				const watcher = new IntersectionObserver(
					(entries) => {
						const seen = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target as HTMLElement);
						for (const el of seen) watcher.unobserve(el);
						if (seen.length) reveal(seen);
					},
					{ rootMargin: "0px 0px -8% 0px" },
				);
				let live = true;
				// Line breaks are only right once the fonts are in.
				document.fonts.ready.then(() => {
					if (live) for (const name of ["rule", "bar", "rise", "split"]) for (const el of all(name)) watcher.observe(el);
				});
				return () => {
					live = false;
					watcher.disconnect();
				};
			}, root);
		},
		{ scope },
	);

	return (
		<div ref={scope} className={className}>
			{children}
		</div>
	);
}
