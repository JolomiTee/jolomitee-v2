"use client";

import { T, useGT } from "gt-next";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import { cn } from "@/lib/utils";

export interface ArchiveItem {
	slug: string;
	name: string;
	image: string;
	stack: string[];
	tags: { value: string; label: string }[];
}

/** Search and tag live in the URL, so a filtered list can be shared and survives going back. */
export function FilteredArchive({ projects }: { projects: ArchiveItem[] }) {
	const params = useSearchParams();
	const query = params.get("q") ?? "";
	const tag = params.get("tag") ?? "";

	function update(next: { q?: string; tag?: string }) {
		const url = new URL(window.location.href);
		for (const [key, value] of Object.entries(next)) {
			if (value) url.searchParams.set(key, value);
			else url.searchParams.delete(key);
		}
		window.history.replaceState(null, "", url);
	}

	return <Archive projects={projects} query={query} tag={tag} update={update} />;
}

export default function Archive({
	projects,
	query = "",
	tag = "",
	update = () => {},
}: {
	projects: ArchiveItem[];
	query?: string;
	tag?: string;
	update?: (next: { q?: string; tag?: string }) => void;
}) {
	const t = useGT();
	const id = useId();
	const [hovered, setHovered] = useState<string | null>(null);

	const tags = useMemo(() => {
		const seen = new Map<string, { value: string; label: string; count: number }>();
		for (const item of projects.flatMap((p) => p.tags)) {
			const known = seen.get(item.value);
			seen.set(item.value, { ...item, count: (known?.count ?? 0) + 1 });
		}
		return [...seen.values()].sort((a, b) => a.label.localeCompare(b.label));
	}, [projects]);

	const shown = useMemo(() => {
		const words = query.toLowerCase().split(/\s+/).filter(Boolean);
		return projects.filter((p) => {
			if (tag && !p.tags.some((x) => x.value === tag)) return false;
			const text = [p.name, ...p.tags.map((x) => x.label)].join(" ").toLowerCase();
			return words.every((w) => text.includes(w));
		});
	}, [projects, query, tag]);

	const preview = shown.find((p) => p.slug === hovered) ?? shown[0];

	return (
		<div className="frame">
			<div className="grid lg:grid-cols-12">
				<label htmlFor={`${id}-q`} className="sr-only">
					<T>Search projects</T>
				</label>
				<input
					id={`${id}-q`}
					type="search"
					defaultValue={query}
					key={query === "" ? "empty" : "typed"}
					autoFocus={false}
					onChange={(e) => update({ q: e.target.value })}
					placeholder={t`Search ${{ count: projects.length }} projects`}
					className="min-h-14 border-b border-rule bg-raised px-3 placeholder:text-muted lg:col-span-6"
				/>
				<div className={cn("flex lg:col-span-6", tag ? "bg-ink text-chalk dark:bg-chalk dark:text-ink" : "border-b border-rule bg-raised")}>
					<label htmlFor={`${id}-tag`} className="sr-only">
						<T>Filter by tag</T>
					</label>
					<select
						id={`${id}-tag`}
						value={tag}
						onChange={(e) => update({ tag: e.target.value })}
						className="min-h-14 min-w-0 flex-1 bg-transparent px-3 font-semibold [&>option]:bg-raised [&>option]:text-fg"
					>
						<option value="">{t`All tags`}</option>
						{tags.map((x) => (
							<option key={x.value} value={x.value}>
								{x.label} ({x.count})
							</option>
						))}
					</select>
					{(tag || query) && (
						<button type="button" onClick={() => update({ q: "", tag: "" })} className="px-4 font-semibold hover:underline">
							<T>Clear</T>
						</button>
					)}
				</div>
			</div>
			<p role="status" className="sr-only">{t`Projects shown: ${{ count: shown.length }}`}</p>

			{shown.length ? (
				<div className="pb-18 lg:grid lg:grid-cols-12 lg:pb-24">
					<ul className="lg:col-span-9">
						{shown.map((p) => (
							<li key={p.slug} className="border-b border-seam">
								<TransitionLink
									href={`/projects/${p.slug}`}
									onMouseEnter={() => setHovered(p.slug)}
									onFocus={() => setHovered(p.slug)}
									className="group flex min-h-25 items-center gap-3 bg-ground py-2 transition-colors duration-200 lg:grid lg:min-h-19 lg:grid-cols-9 lg:gap-0 lg:hover:bg-ink lg:hover:text-chalk lg:focus-visible:bg-ink lg:focus-visible:text-chalk dark:lg:hover:bg-chalk dark:lg:hover:text-ink"
								>
									<Image src={p.image} alt="" width={240} height={135} sizes="120px" className="aspect-video w-30 shrink-0 object-cover object-top lg:hidden" />
									<span className="min-w-0 text-lead leading-6 font-semibold tracking-tight lg:col-span-5 lg:ps-3 lg:text-title lg:leading-tight">
										{p.name}
									</span>
									<span className="font-mono text-label leading-5 max-lg:hidden lg:col-span-4 lg:ps-3">{p.stack.slice(0, 4).join(", ")}</span>
								</TransitionLink>
							</li>
						))}
					</ul>
					<div aria-hidden className="hidden lg:col-span-3 lg:block">
						<div className="sticky top-8">
							<div className="relative aspect-video overflow-hidden bg-raised">
								{shown.map((p) => (
									<Image
										key={p.slug}
										src={p.image}
										alt=""
										fill
										sizes="25vw"
										className={cn(
											"object-cover object-top transition-[clip-path] duration-500 ease-out",
											p.slug === preview?.slug ? "z-10 [clip-path:inset(0)]" : "[clip-path:inset(100%_0_0_0)]",
										)}
									/>
								))}
							</div>
							<p className="flex min-h-14 items-center bg-signal px-3 font-bold text-ink">{preview?.name}</p>
						</div>
					</div>
				</div>
			) : (
				<div className="flex flex-col items-start gap-6 bg-ground px-2 py-18 lg:px-3">
					<p className="max-w-[30ch] text-title font-medium">
						<T>No project matches that search and tag together.</T>
					</p>
					<button type="button" onClick={() => update({ q: "", tag: "" })} className="link font-semibold">
						<T>Show all projects</T>
					</button>
				</div>
			)}
		</div>
	);
}
