import { T } from "gt-next";
import { getClients } from "@/lib/content";

const cell =
	"flex h-full min-h-30 px-3 py-5 text-lead font-semibold tracking-tight transition-colors lg:min-h-36 lg:text-2xl lg:leading-tight";

export default async function Clients() {
	const clients = await getClients();
	if (!clients.length) return null;
	return (
		<section className="frame">
			<div className="border-rule py-18 max-lg:border-t lg:py-24">
				<h2 data-split className="px-2 pb-10 text-section font-bold lg:ps-3">
					<T>Teams I&apos;ve worked with</T>
				</h2>
				<ul className="grid grid-cols-2 lg:grid-cols-4">
					{clients.map((c) => (
						<li key={c.name} data-rise className="-me-px -mt-px border border-seam bg-raised">
							{c.link ? (
								<a
									href={c.link}
									target="_blank"
									rel="noopener noreferrer"
									className={`${cell} hover:bg-signal hover:text-ink focus-visible:bg-signal focus-visible:text-ink`}
								>
									{c.name}
								</a>
							) : (
								<span className={cell}>{c.name}</span>
							)}
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
