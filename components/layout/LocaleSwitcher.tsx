"use client";

import { useGT, useLocale } from "gt-next";
import { useLocalizeHref } from "gt-next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LOCALES, stripLocale } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Real links to this same page in each language, so they work in new tabs and for crawlers. */
export default function LocaleSwitcher({ className }: { className?: string }) {
	const t = useGT();
	const locale = useLocale();
	const localize = useLocalizeHref();
	const path = stripLocale(usePathname());
	const [open, setOpen] = useState(false);
	const root = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const id = useId();

	useEffect(() => {
		if (!open) return;
		const outside = (e: PointerEvent) => {
			if (!root.current?.contains(e.target as Node)) setOpen(false);
		};
		const escape = (e: KeyboardEvent) => {
			if (e.key !== "Escape") return;
			setOpen(false);
			button.current?.focus();
		};
		document.addEventListener("pointerdown", outside);
		document.addEventListener("keydown", escape);
		return () => {
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("keydown", escape);
		};
	}, [open]);

	const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];

	return (
		<div
			ref={root}
			className={cn("relative", className)}
			onBlur={(e) => {
				if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false);
			}}
		>
			<button
				ref={button}
				type="button"
				aria-expanded={open}
				aria-controls={id}
				aria-label={t`Language: ${{ name: current.name }}`}
				onClick={() => setOpen((v) => !v)}
				className="flex h-full min-h-11 w-full items-center text-start hover:underline"
			>
				{current.name}
			</button>
			<ul id={id} hidden={!open} className="absolute start-0 top-full z-10 w-44 bg-panel text-panel-fg">
				{LOCALES.map((l) => (
					<li key={l.code}>
						{/* A full page load: the language sits above the root layout. */}
						<a
							href={localize(path, l.code)}
							hrefLang={l.code}
							lang={l.code}
							aria-current={l.code === current.code ? "true" : undefined}
							className="flex min-h-11 items-center border-b border-panel-seam px-3 hover:bg-signal hover:text-ink aria-[current=true]:font-bold"
						>
							{l.name}
						</a>
					</li>
				))}
			</ul>
		</div>
	);
}
