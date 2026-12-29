import { T, Var } from "gt-next";
import { getGT } from "gt-next/server";
import { getSiteSettings } from "@/lib/content";
import { emailLink, whatsappLink } from "@/lib/message-links";

const button = "flex min-h-14 items-center px-4 font-bold";

/** For projects with no public link: opens a message that already names the project. */
export default async function DemoRequest({ project }: { project: string }) {
	const t = await getGT();
	const { email, whatsapp } = await getSiteSettings();
	const text = [t`Hi Jolomi,`, t`I would like a demo of ${{ project }}.`, t`These times suit me:`].join("\n\n") + "\n";
	return (
		<section id="demo" className="scroll-mt-8 bg-raised">
			<div className="flex flex-col items-start gap-6 px-3 py-12 lg:px-6 lg:py-18">
				<h2 data-split className="text-section font-bold">
					<T>Ask for a demo</T>
				</h2>
				<p className="max-w-[44ch] text-lead text-muted">
					<T>This project has no public link, but I can show it to you on a video call. Tell me when suits you.</T>
				</p>
				<div className="flex flex-wrap gap-3">
					<a href={emailLink(email, t`Demo request: ${{ project }}`, text)} className={`${button} bg-signal text-ink hover:bg-ink hover:text-chalk dark:hover:bg-chalk dark:hover:text-ink`}>
						<T>Open in my email app</T>
					</a>
					<a
						href={whatsappLink(whatsapp, text)}
						target="_blank"
						rel="noopener noreferrer"
						className={`${button} border border-muted hover:border-fg`}
					>
						<T>Open in WhatsApp</T>
					</a>
				</div>
				<p className="text-muted">
					<T>
						If nothing opens, write to <Var>{email}</Var>.
					</T>
				</p>
			</div>
		</section>
	);
}
