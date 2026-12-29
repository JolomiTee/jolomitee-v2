"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { useScroller } from "./SmoothScroll";

const COLUMNS = 12;
/** If a page takes longer than this, the columns open again so nobody is stuck. */
const GIVE_UP = 6000;

const TransitionContext = createContext<(href: string) => void>(() => {});
export const useTransitionTo = () => useContext(TransitionContext);

/** The page grid closes over the old page and opens on the new one. */
export default function PageTransition({ children }: { children: React.ReactNode }) {
	const router = useRouter();
	const pathname = usePathname();
	const scroller = useScroller();
	const cover = useRef<HTMLDivElement>(null);
	const covered = useRef(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	const open = useCallback(() => {
		clearTimeout(timer.current);
		if (!covered.current || !cover.current) return;
		covered.current = false;
		scroller.pause(false);
		gsap.to(cover.current.children, {
			scaleY: 0,
			transformOrigin: "top",
			duration: 0.7,
			ease: "expo.inOut",
			stagger: { amount: 0.25, from: "end" },
			overwrite: true,
			onComplete: () => {
				gsap.set(cover.current, { visibility: "hidden" });
			},
		});
	}, [scroller]);

	const go = useCallback(
		(href: string) => {
			if (covered.current) return;
			if (!cover.current || !window.matchMedia(MOTION_OK).matches) {
				router.push(href);
				return;
			}
			covered.current = true;
			scroller.pause(true);
			router.prefetch(href);
			gsap.set(cover.current, { visibility: "visible" });
			gsap.fromTo(
				cover.current.children,
				{ scaleY: 0, transformOrigin: "bottom" },
				{
					scaleY: 1,
					duration: 0.55,
					ease: "expo.inOut",
					stagger: { amount: 0.2 },
					overwrite: true,
					onComplete: () => {
						router.push(href);
						timer.current = setTimeout(open, GIVE_UP);
					},
				},
			);
		},
		[open, router, scroller],
	);

	// A new path means the new page is on screen, whether we covered the old one or not.
	const previous = useRef(pathname);
	useEffect(() => {
		if (previous.current === pathname) return;
		previous.current = pathname;
		if (!covered.current) return;
		scroller.to(0, { immediate: true });
		document.getElementById("main")?.focus({ preventScroll: true });
		requestAnimationFrame(() => {
			ScrollTrigger.refresh();
			open();
		});
	}, [pathname, open, scroller]);

	useEffect(() => () => clearTimeout(timer.current), []);

	return (
		<TransitionContext.Provider value={go}>
			{children}
			<div
				ref={cover}
				aria-hidden
				className="pointer-events-none invisible fixed inset-0 z-50 grid"
				style={{ gridTemplateColumns: `repeat(${COLUMNS}, 1fr)` }}
			>
				{Array.from({ length: COLUMNS }, (_, i) => (
					// The orange column is the "I" in the name, in the same place it holds there.
					<div key={i} className={`-me-px scale-y-0 ${i === COLUMNS - 1 ? "bg-signal" : "bg-panel"}`} />
				))}
			</div>
		</TransitionContext.Provider>
	);
}
