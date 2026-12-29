import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { T } from "gt-next";
import { getGT, getLocale } from "gt-next/server";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import PageTitle, { actionBar } from "@/components/layout/PageTitle";
import PageMotion from "@/components/motion/PageMotion";
import TransitionLink from "@/components/motion/TransitionLink";
import DemoRequest from "@/components/work/DemoRequest";
import { getFeaturedProjects, getProject, getProjects } from "@/lib/content";
import { alternates } from "@/lib/site";
import { translateBlocks, translateOptional } from "@/lib/translate-content";
import { imageSize, urlFor } from "@/sanity/lib/image";

type Props = { params: Promise<{ slug: string }> };

/** Featured projects are built ahead. The rest render on the first visit and are then cached. */
export async function generateStaticParams() {
	return (await getFeaturedProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const project = await getProject(slug);
	if (!project) return {};
	const t = await getGT();
	const stack = project.stack.map((s) => s.label).join(", ");
	const description =
		(await translateOptional(project.summary)) ??
		(stack ? t`${{ name: project.name }}, built with ${{ stack }}.` : project.name);
	return {
		title: project.name,
		description,
		alternates: alternates(`/projects/${slug}`, await getLocale()),
		openGraph: { title: project.name, description, images: [urlFor(project.image).width(1200).height(630).url()] },
	};
}

const host = (link: string) => new URL(link).host.replace(/^www\./, "");

const portable: PortableTextComponents = {
	block: {
		h2: ({ children }) => <h2 className="pt-6 text-title font-bold">{children}</h2>,
		h3: ({ children }) => <h3 className="pt-4 text-2xl font-bold">{children}</h3>,
		normal: ({ children }) => <p className="text-lead leading-8 text-muted">{children}</p>,
	},
	marks: {
		link: ({ children, value }) => (
			<a href={value?.href} rel="noopener noreferrer" className="link text-fg">
				{children}
			</a>
		),
	},
	list: {
		bullet: ({ children }) => <ul className="list-[square] ps-5 text-lead leading-8 text-muted marker:text-signal">{children}</ul>,
		number: ({ children }) => <ol className="list-decimal ps-6 text-lead leading-8 text-muted">{children}</ol>,
	},
};

export default async function Page({ params }: Props) {
	const { slug } = await params;
	const [project, featured, all] = await Promise.all([getProject(slug), getFeaturedProjects(), getProjects()]);
	if (!project) notFound();

	// Featured work leads to more featured work; everything else walks the archive.
	const circle = featured.some((p) => p.slug === slug) ? featured : all;
	const next = circle[(circle.findIndex((p) => p.slug === slug) + 1) % circle.length];
	const t = await getGT();
	const [summary, body, recording, captions] = await Promise.all([
		translateOptional(project.summary),
		project.body ? translateBlocks(project.body) : null,
		translateOptional(project.video?.description ?? null),
		Promise.all(project.gallery.map((g) => translateOptional(g.caption))),
	]);
	const { width, height } = imageSize(project.image);
	const fact = "flex flex-col gap-0.5 [&_dt]:text-muted [&_dd]:font-semibold";

	return (
		<PageMotion key={slug}>
			<PageTitle text={project.name}>
				{project.access === "demo" && (
					<a href="#demo" className={actionBar}>
						<T>Ask for a demo</T>
					</a>
				)}
				{project.access === "live" && project.link && (
					<a href={project.link} target="_blank" rel="noopener noreferrer" className={actionBar}>
						<span className="truncate">
							<T>Visit the site</T> <span dir="ltr">({host(project.link)})</span>
						</span>
					</a>
				)}
			</PageTitle>
			<article className="frame">
				{project.video ? (
					<figure className="bg-ground">
						{/* The recording has no sound, so its description stands in for captions. */}
						<video
							controls
							playsInline
							preload="none"
							src={project.video.url}
							poster={urlFor(project.image).width(1920).auto("format").url()}
							aria-label={t`${{ project: project.name }}, screen recording`}
							style={{ aspectRatio: `${width} / ${height}` }}
							className="w-full bg-panel"
						/>
						{recording && <figcaption className="max-w-[65ch] px-2 py-3 text-muted lg:ps-3">{recording}</figcaption>}
					</figure>
				) : (
					<div className="overflow-hidden bg-raised">
						<Image
							data-parallax
							src={urlFor(project.image).url()}
							alt={project.alt ?? ""}
							width={width}
							height={height}
							loading="eager"
							fetchPriority="high"
							sizes="(min-width: 64rem) calc(100vw - 96px), 100vw"
							className="h-auto w-full"
						/>
					</div>
				)}
				<div className="gap-y-12 py-10 max-lg:flex max-lg:flex-col-reverse lg:grid lg:grid-cols-12 lg:py-18">
					<dl className="flex flex-col gap-6 self-start bg-ground px-2 lg:col-span-4 lg:ps-3 lg:pe-6">
						{project.role && (
							<div className={fact}>
								<dt>
									<T context="Job role on a project">Role</T>
								</dt>
								<dd lang="en" dir="auto">{project.role}</dd>
							</div>
						)}
						{project.year && (
							<div className={fact}>
								<dt>
									<T>Year</T>
								</dt>
								<dd>{project.year}</dd>
							</div>
						)}
						{project.client && (
							<div className={fact}>
								<dt>
									<T>Client</T>
								</dt>
								<dd>{project.client}</dd>
							</div>
						)}
						{project.repo && (
							<div className={fact}>
								<dt>
									<T>Code</T>
								</dt>
								<dd>
									<a href={project.repo} target="_blank" rel="noopener noreferrer" className="link">
										GitHub
									</a>
								</dd>
							</div>
						)}
						{!summary && !body ? null : <StackList items={project.stack.map((s) => s.label)} />}
					</dl>
					<div className="flex flex-col gap-6 bg-ground px-2 lg:col-span-7 lg:ps-3 lg:pe-12">
						{summary && (
							<p data-split className="text-[1.75rem] leading-[1.2] font-medium tracking-tight lg:text-[2.5rem]">
								{summary}
							</p>
						)}
						{body && <PortableText value={body} components={portable} />}
						{/* No story written yet: lead with what it was built with, not filler. */}
						{!summary && !body && <StackList large items={project.stack.map((s) => s.label)} />}
					</div>
				</div>
				{project.gallery.length > 0 && (
					<ul className="grid gap-px pb-18 lg:grid-cols-2">
						{project.gallery.map((g, i) => (
							<li key={g.ref} data-rise className="bg-ground">
								<Image
									src={urlFor(g.ref).url()}
									alt={g.alt ?? ""}
									{...imageSize(g.ref)}
									sizes="(min-width: 64rem) 50vw, 100vw"
									className="h-auto w-full"
								/>
								{captions[i] && <p className="max-w-[60ch] px-2 pt-2 pb-6 text-muted lg:px-3">{captions[i]}</p>}
							</li>
						))}
					</ul>
				)}
				{project.access === "demo" && <DemoRequest project={project.name} />}
			</article>
			{next && next.slug !== slug && (
				<div className="frame pb-px">
					<TransitionLink
						href={`/projects/${next.slug}`}
						className="group flex flex-col gap-2 bg-ink px-2.5 py-8 text-chalk transition-colors duration-300 hover:bg-signal hover:text-ink lg:grid lg:min-h-56 lg:grid-cols-12 lg:items-center dark:bg-chalk dark:text-ink dark:hover:bg-signal"
					>
						<span className="font-semibold lg:col-span-4 lg:ps-3.5 lg:text-lead">
							<T>Next project</T>
						</span>
						<span className="text-5xl leading-none font-bold tracking-[-0.04em] lg:col-span-8 lg:ps-3 lg:text-[clamp(3rem,6cqw,6rem)]">
							{next.name}
						</span>
					</TransitionLink>
				</div>
			)}
		</PageMotion>
	);
}

function StackList({ items, large }: { items: string[]; large?: boolean }) {
	if (!items.length) return null;
	return (
		<div className="flex flex-col gap-1.5">
			<h2 className={large ? "text-title font-bold" : "text-muted"}>
				<T>Built with</T>
			</h2>
			<ul className={`font-mono ${large ? "text-lead leading-9" : "text-label"}`}>
				{items.map((s) => (
					<li key={s}>{s}</li>
				))}
			</ul>
		</div>
	);
}
