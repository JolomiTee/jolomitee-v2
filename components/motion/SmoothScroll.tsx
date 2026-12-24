"use client";

import "lenis/dist/lenis.css";
import Lenis from "lenis";
import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { DESKTOP, gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

interface Scroller {
	/** Scrolls smoothly when smooth scrolling is on, and jumps when it is not. */
	to: (target: number | string | HTMLElement, options?: { immediate?: boolean }) => void;
	pause: (paused: boolean) => void;
}

const ScrollContext = createContext<Scroller>({ to: () => {}, pause: () => {} });
export const useScroller = () => useContext(ScrollContext);

/** Lenis on desktop only: phones already scroll smoothly, and reduced motion wins everywhere. */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
	const lenis = useRef<Lenis | null>(null);

	useEffect(() => {
		const mm = gsap.matchMedia();
		mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
			const instance = new Lenis({ anchors: true });
			lenis.current = instance;
			instance.on("scroll", ScrollTrigger.update);
			const tick = (time: number) => instance.raf(time * 1000);
			gsap.ticker.add(tick);
			gsap.ticker.lagSmoothing(0);
			return () => {
				gsap.ticker.remove(tick);
				gsap.ticker.lagSmoothing(500, 33);
				instance.destroy();
				lenis.current = null;
			};
		});
		return () => mm.revert();
	}, []);

	const scroller = useMemo<Scroller>(
		() => ({
			to(target, { immediate = false } = {}) {
				if (lenis.current) return lenis.current.scrollTo(target, { immediate, force: true });
				if (typeof target === "number") return window.scrollTo(0, target);
				const el = typeof target === "string" ? document.querySelector(target) : target;
				el?.scrollIntoView();
			},
			pause(paused) {
				if (paused) lenis.current?.stop();
				else lenis.current?.start();
			},
		}),
		[],
	);

	return <ScrollContext.Provider value={scroller}>{children}</ScrollContext.Provider>;
}
