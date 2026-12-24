/** The 12 column lines the whole site sits on. Phones show every other one. */
export default function GridOverlay() {
	return (
		<div aria-hidden className="pointer-events-none fixed inset-y-0 start-(--margin) end-(--margin) -z-10">
			{Array.from({ length: 13 }, (_, i) => (
				<span
					key={i}
					className={`absolute inset-y-0 w-px bg-seam ${i % 2 ? "max-lg:hidden" : ""}`}
					style={{ insetInlineStart: `${(i / 12) * 100}%` }}
				/>
			))}
		</div>
	);
}
