"use client";

import { T } from "gt-next";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import { useScroller } from "@/components/motion/SmoothScroll";
import LocaleSwitcher from "./LocaleSwitcher";
import ThemeToggle from "./ThemeToggle";

export default function MobileMenu() {
	const dialog = useRef<HTMLDialogElement>(null);
	const pathname = usePathname();
	const scroller = useScroller();
	const [openOn, setOpenOn] = useState<string | null>(null);
	// Opening is tied to a path, so arriving on another page closes the menu.
	const open = openOn === pathname;

	useEffect(() => {
		const el = dialog.current;
		if (!el) return;
		if (open && !el.open) el.showModal();
		if (!open && el.open) el.close();
		scroller.pause(open);
	}, [open, scroller]);

	const close = () => setOpenOn(null);
	const item = "flex min-h-16 items-center border-b border-panel-seam px-2 text-4xl font-bold tracking-tight";

	return (
		<div className="lg:hidden">
			<button
				type="button"
				aria-haspopup="dialog"
				onClick={() => setOpenOn(pathname)}
				className="min-h-11 px-2 font-semibold"
			>
				<T>Menu</T>
			</button>
			<dialog
				ref={dialog}
				onClose={close}
				className="m-0 h-dvh max-h-none w-full max-w-none bg-panel px-(--margin) text-panel-fg backdrop:bg-transparent"
			>
				<div className="flex h-15 items-center justify-between border-b border-panel-muted ps-2">
					<span className="font-bold">JolomiTee</span>
					<button type="button" onClick={close} className="min-h-11 px-2 font-semibold">
						<T>Close</T>
					</button>
				</div>
				<nav className="pt-10">
					<TransitionLink href="/projects" className={item}>
						<T>Work</T>
					</TransitionLink>
					<TransitionLink href="/resume" className={item}>
						<T>Resume</T>
					</TransitionLink>
					<a href="#contact" onClick={close} className={item}>
						<T>Contact</T>
					</a>
				</nav>
				<div className="flex gap-10 px-2 pt-8 text-lead">
					<LocaleSwitcher />
					<ThemeToggle className="min-h-11" />
				</div>
			</dialog>
		</div>
	);
}
