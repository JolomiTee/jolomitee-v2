import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Letter, columns it spans, and the Archivo width that fills them.
 * The "I" of each row is a solid column, and the letters on either side slide out from behind it.
 */
type Letter = readonly [letter: string, span: number, stretch: string];
const ROWS: Record<"first" | "last", { before: Letter[]; after: Letter[] }> = {
	first: { before: [["J", 2, "125%"], ["O", 2, "92%"], ["L", 2, "125%"], ["O", 2, "92%"], ["M", 3, "125%"]], after: [] },
	last: { before: [["T", 2, "110%"], ["A", 2, "95%"]], after: [["W", 3, "104%"], ["O", 2, "92%"]] },
};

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
			<Letters letters={ROWS[row].before} side="before" />
			<div className="name-i">
				<span data-column data-intro />
			</div>
			<Letters letters={ROWS[row].after} side="after" />
			{children}
		</div>
	);
}

function Letters({ letters, side }: { letters: Letter[]; side: "before" | "after" }) {
	if (!letters.length) return null;
	return (
		<div className="name-group">
			<div data-drawer={side} data-intro className="name-drawer">
				{letters.map(([letter, span, stretch], i) => (
					<div key={i} className="name-cell" style={{ "--span": span, "--full": stretch } as CSSProperties}>
						<span data-letter className="name-letter">
							{letter}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}
