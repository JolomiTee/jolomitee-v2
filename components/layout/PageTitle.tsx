import { cn } from "@/lib/utils";

/** Inner page heading, sized so long names still fit the columns. */
export default function PageTitle({ text, children }: { text: string; children?: React.ReactNode }) {
	const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
	const size =
		text.length <= 9
			? "text-[clamp(4rem,14cqw,12.5rem)] leading-[0.92]"
			: longest <= 11 && text.length <= 30
				? "text-[clamp(2.75rem,9.5cqw,8rem)] leading-[0.94]"
				: "text-[clamp(2.25rem,6.5cqw,5.5rem)] leading-none";
	return (
		<div className="frame">
			<div className="flex flex-col gap-8 border-b border-rule pt-12 pb-5 lg:grid lg:min-h-70 lg:grid-cols-12 lg:items-end lg:gap-0 lg:pt-16 lg:pb-8">
				<h1
					data-split
					className={cn("px-2 pb-[0.06em] font-bold tracking-[-0.045em] lg:ps-3 lg:pe-6", size, children ? "lg:col-span-9" : "lg:col-span-12")}
				>
					{text}
				</h1>
				{children && <div className="lg:col-span-3">{children}</div>}
			</div>
		</div>
	);
}

export const actionBar = "flex min-h-14 items-center bg-signal px-3 font-bold text-ink hover:bg-ink hover:text-chalk dark:hover:bg-chalk dark:hover:text-ink";
