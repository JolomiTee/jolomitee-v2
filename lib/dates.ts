/** "2025-08-16" to "Aug 2025", in the page's language. Read as UTC so the month never shifts. */
export function monthYear(date: string, locale: string) {
	return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" }).format(
		new Date(date),
	);
}

const HALF = 6;
const monthIndex = (d: Date) => d.getUTCFullYear() * 12 + d.getUTCMonth() + (d.getUTCDate() - 1) / 31;

/** Half-year columns covering every entry, and where each bar sits in them (0 to 100). */
export function timeline(entries: { start: string; end: string | null }[], now = new Date()) {
	const today = monthIndex(now);
	const first = Math.floor(Math.min(...entries.map((e) => monthIndex(new Date(e.start)))) / HALF) * HALF;
	const last = (Math.floor(today / HALF) + 1) * HALF;
	const pct = (m: number) => ((m - first) / (last - first)) * 100;
	return {
		columns: Array.from({ length: (last - first) / HALF }, (_, i) => {
			const m = first + i * HALF;
			return new Date(Date.UTC(Math.floor(m / 12), m % 12, 1)).toISOString();
		}),
		bars: entries.map((e) => {
			const from = pct(monthIndex(new Date(e.start)));
			const to = pct(e.end ? monthIndex(new Date(e.end)) : today);
			return { offset: from, width: Math.max(to - from, 1) };
		}),
	};
}
