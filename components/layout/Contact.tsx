import { T } from "gt-next";
import PageMotion from "@/components/motion/PageMotion";
import { getSiteSettings } from "@/lib/content";
import EnquiryForm from "./EnquiryForm";

const row = "flex min-h-16 items-center border-t border-panel-seam hover:text-signal";
const external = { target: "_blank", rel: "noopener noreferrer" };

/** Closes every page with both paths: hiring, and a project. */
export default async function Contact() {
	const contact = await getSiteSettings();
	return (
		<footer id="contact" className="frame scroll-mt-4">
			<PageMotion className="bg-panel text-panel-fg">
				<div className="grid lg:grid-cols-2">
					<section className="order-2 flex flex-col justify-between gap-12 border-panel-seam px-3 py-12 max-lg:border-t lg:order-1 lg:border-e lg:py-18 lg:ps-6 lg:pe-12">
						<h2 data-split className="text-section font-bold">
							<T>Hiring for a team?</T>
						</h2>
						<ul className="text-lead font-semibold lg:text-2xl">
							<li>
								<a href={contact.resume} {...external} className={row}>
									<T>Download resume (PDF)</T>
								</a>
							</li>
							<li>
								<a href={contact.linkedin} {...external} className={row}>
									LinkedIn
								</a>
							</li>
							<li>
								<a href={contact.github} {...external} className={row}>
									GitHub
								</a>
							</li>
							<li>
								<a href={contact.x} {...external} className={row}>
									X
								</a>
							</li>
						</ul>
					</section>
					<section className="order-1 flex flex-col gap-10 px-3 py-12 lg:order-2 lg:px-6 lg:py-18">
						<h2 data-split className="text-section font-bold">
							<T>Have a project in mind?</T>
						</h2>
						<EnquiryForm email={contact.email} whatsapp={contact.whatsapp} />
					</section>
				</div>
				<dl className="grid grid-cols-2 gap-y-6 border-t border-panel-seam pt-7 pb-10 lg:grid-cols-4 [&_dd]:font-semibold [&_dt]:text-panel-muted [&>div]:ps-3 lg:[&>div]:ps-6">
					<div>
						<dt>
							<T>Email</T>
						</dt>
						<dd>
							<a href={`mailto:${contact.email}`} className="break-all hover:underline">
								{contact.email}
							</a>
						</dd>
					</div>
					<div>
						<dt>
							<T>Chat</T>
						</dt>
						<dd>
							<a href={contact.whatsapp} {...external} className="hover:underline">
								WhatsApp
							</a>
						</dd>
					</div>
					<div>
						<dt>
							<T>Based in</T>
						</dt>
						<dd>
							<T>Abuja, Nigeria</T>
						</dd>
					</div>
					<div>
						<dt>
							<T>Birthday</T>
						</dt>
						<dd>
							<T>4 March</T>
						</dd>
					</div>
				</dl>
			</PageMotion>
		</footer>
	);
}
