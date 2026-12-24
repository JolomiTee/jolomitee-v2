import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Letter, columns it spans, and the Archivo width that fills them. "I" is a solid column. */
const FIRST = [["J", 2, "125%"], ["O", 2, "92%"], ["L", 2, "125%"], ["O", 2, "92%"], ["M", 3, "125%"], ["I"]] as const;
const LAST = [["T", 2, "110%"], ["A", 2, "95%"], ["I"], ["W", 3, "104%"], ["O", 2, "92%"]] as const;

/** Drawn letters only. The page says the name in its visually hidden h1. */
export default function NameRow({
	row,
	children,
	className,
}: {
	row: "first" | "last";
	children?: React.ReactNode;
	className?: string;
}) {
	return (
		<div aria-hidden className={cn("name-row", className)}>
			{(row === "first" ? FIRST : LAST).map(([letter, span, stretch], i) =>
				span === undefined ? (
					<div key={i} className="name-i">
						<span data-column data-intro />
					</div>
				) : (
					<div key={i} className="name-cell" style={{ "--span": span, "--full": stretch } as CSSProperties}>
						<span data-letter data-intro className="name-letter">
							{letter}
						</span>
					</div>
				),
			)}
			{children}
		</div>
	);
}
