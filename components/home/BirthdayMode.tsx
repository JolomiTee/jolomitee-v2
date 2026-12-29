"use client";

import { T, useGT } from "gt-next";
import { useTheme } from "next-themes";
import { useRef, useState, useSyncExternalStore } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { BIRTHDAY } from "@/lib/site";
import { Fireworks } from "./fireworks";
import NameRow from "./Name";

/** Pages are built ahead of time, so the date is checked in the browser, on Lagos time. ?birthday=1 previews it. */
function isBirthday() {
	if (new URLSearchParams(window.location.search).get("birthday") === "1") return true;
	const parts = new Intl.DateTimeFormat("en", { timeZone: "Africa/Lagos", month: "numeric", day: "numeric" }).formatToParts();
	const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
	return part("month") === BIRTHDAY.month && part("day") === BIRTHDAY.day;
}
const never = () => () => {};

/** On 4 March the hero becomes a firework show, until the visitor moves on to the site. */
export default function BirthdayMode({ email, children }: { email: string; children: React.ReactNode }) {
	const today = useSyncExternalStore(never, isBirthday, () => false);
	const [dismissed, setDismissed] = useState(false);
	if (!today || dismissed) return children;
	return (
		<Celebration
			email={email}
			onLeave={() => {
				setDismissed(true);
				requestAnimationFrame(() => ScrollTrigger.refresh());
			}}
		/>
	);
}

function Celebration({ email, onLeave }: { email: string; onLeave: () => void }) {
	const t = useGT();
	const { resolvedTheme } = useTheme();
	const root = useRef<HTMLElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const show = useRef<Fireworks | null>(null);
	const [still, setStill] = useState(false);
	const dark = resolvedTheme === "dark";

	useGSAP(
		() => {
			const el = canvas.current;
			if (!el) return;
			const fireworks = new Fireworks(el);
			show.current = fireworks;
			const mm = gsap.matchMedia();

			mm.add(MOTION_OK, () => {
				setStill(false);
				let visible = true;
				const tick = (_: number, delta: number) => {
					if (visible && !document.hidden) fireworks.step(Math.min(delta / 1000, 0.05), dark);
				};
				gsap.ticker.add(tick);
				const watch = new IntersectionObserver(([entry]) => {
					visible = entry.isIntersecting;
				});
				watch.observe(el);
				gsap.to("[data-flame]", {
					scaleY: 1.12,
					scaleX: 0.93,
					skewX: 4,
					transformOrigin: "50% 100%",
					duration: 0.32,
					ease: "sine.inOut",
					repeat: -1,
					yoyo: true,
				});
				return () => {
					gsap.ticker.remove(tick);
					watch.disconnect();
				};
			}, root.current ?? undefined);

			mm.add("(prefers-reduced-motion: reduce)", () => {
				setStill(true);
				fireworks.still(dark);
			});

			const resize = new ResizeObserver(() => {
				fireworks.resize();
				if (!window.matchMedia(MOTION_OK).matches) fireworks.still(dark);
			});
			resize.observe(el);
			return () => resize.disconnect();
		},
		{ scope: root, dependencies: [dark], revertOnUpdate: true },
	);

	const action = "flex min-h-16 items-start px-3 py-5 text-start text-lead font-semibold lg:min-h-36 lg:py-8";
	return (
		<section ref={root} className="frame flex min-h-[calc(100svh-60px)] flex-col lg:min-h-[calc(100svh-64px)]">
			<h1 className="sr-only">Jolomi Taiwo</h1>
			<div className="relative min-h-60 flex-1">
				<canvas
					ref={canvas}
					aria-hidden
					className="absolute inset-0 h-full w-full"
					onPointerDown={(e) => {
						if (still) return;
						const box = e.currentTarget.getBoundingClientRect();
						show.current?.launch(e.clientX - box.left, e.clientY - box.top);
					}}
				/>
				{/* The last "I" of the first row is the candle. */}
				<svg
					aria-hidden
					viewBox="0 0 112 80"
					className="pointer-events-none absolute right-0 bottom-0 w-[calc(100%/12)] translate-y-[27%] overflow-visible"
				>
					<g data-flame>
						<path d="M56 0C74 24 84 38 84 52 84 67 72 76 56 76 40 76 28 67 28 52 28 38 38 24 56 0Z" fill="#FFB020" />
						<path d="M56 38C64 49 69 56 69 63 69 71 63 76 56 76 49 76 43 71 43 63 43 56 48 49 56 38Z" fill="#FAFBFB" />
					</g>
				</svg>
			</div>
			<NameRow row="first" className="border-b border-rule" />
			<div className="grid grid-cols-2 lg:grid-cols-12">
				<p className="col-span-2 bg-ground px-2 py-6 text-[1.875rem] leading-tight font-semibold tracking-tight lg:col-span-6 lg:border-s lg:border-seam lg:ps-3 lg:pt-7 lg:text-[2.5rem]">
					<T>It&apos;s my birthday today.</T>
				</p>
				{!still && (
					<button
						type="button"
						onClick={() => show.current?.launch()}
						className={`${action} col-span-2 bg-signal text-ink hover:bg-chalk lg:col-span-2`}
					>
						<T>Launch a firework</T>
					</button>
				)}
				<a
					href={`mailto:${email}?subject=${encodeURIComponent(t`Happy birthday, Jolomi`)}`}
					className={`${action} bg-raised hover:underline lg:col-span-2`}
				>
					<T>Send me a wish</T>
				</a>
				<button type="button" onClick={onLeave} className={`${action} bg-ground hover:underline lg:col-span-2`}>
					<T>Go to the site</T>
				</button>
			</div>
		</section>
	);
}
