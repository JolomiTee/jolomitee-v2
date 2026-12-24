"use client";

import { T, useGT, Var } from "gt-next";
import { useState } from "react";

const field =
	"w-full border-b border-panel-muted bg-transparent py-3 text-lead text-panel-fg focus-visible:border-signal focus-visible:outline-none aria-invalid:border-signal";
const problem = "pt-2 text-label text-signal";
const button = "flex min-h-14 items-center px-4 font-bold";

/**
 * Writes the visitor's message for them, then opens it in their own email app or in WhatsApp.
 * Nothing is sent from the site, so it needs no email service.
 */
export default function EnquiryForm({ email, whatsapp }: { email: string; whatsapp: string }) {
	const t = useGT();
	const [missing, setMissing] = useState<string[]>([]);
	const [ready, setReady] = useState<{ via: "email" | "whatsapp"; text: string } | null>(null);
	const [copied, setCopied] = useState(false);

	const topics = [t`A new website`, t`A web app`, t`Improving a site I already have`, t`Something else`];

	function write(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const get = (key: string) => String(data.get(key) ?? "").trim();
		const [name, topic, message] = [get("name"), get("topic"), get("body")];

		const empty = [!name && "name", message.length < 10 && "body"].filter((x): x is string => Boolean(x));
		setMissing(empty);
		if (empty.length) {
			setReady(null);
			(event.currentTarget.elements.namedItem(empty[0]) as HTMLElement).focus();
			return;
		}

		const about = topic === topics.at(-1) ? null : t`I need help with this: ${{ topic }}`;
		const text = [t`Hi Jolomi,`, about, message, name].filter(Boolean).join("\n\n");
		const via = (event.nativeEvent as SubmitEvent).submitter?.dataset.via === "whatsapp" ? "whatsapp" : "email";
		if (via === "whatsapp") {
			window.open(`${whatsapp}${whatsapp.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`, "_blank", "noopener");
		} else {
			const subject = encodeURIComponent(t`Project enquiry from ${{ name }}`);
			// Email apps expect Windows line endings in a link.
			window.open(`mailto:${email}?subject=${subject}&body=${encodeURIComponent(text.replace(/\r?\n/g, "\r\n"))}`, "_self");
		}
		setCopied(false);
		setReady({ via, text });
	}

	return (
		// Without JavaScript the browser fills in the email itself from the field called "body".
		<form onSubmit={write} action={`mailto:${email}`} method="get" noValidate className="flex flex-col gap-6">
			<label>
				<T>Your name</T>
				<input name="name" autoComplete="name" required maxLength={100} aria-invalid={missing.includes("name") || undefined}
					aria-describedby={missing.includes("name") ? "name-problem" : undefined} className={field} />
			</label>
			{missing.includes("name") && (
				<p id="name-problem" className={`-mt-6 ${problem}`}>
					<T>Add your name.</T>
				</p>
			)}
			<label>
				<T>What do you need?</T>
				<select name="topic" className={`${field} [&>option]:text-ink`}>
					{topics.map((topic) => (
						<option key={topic}>{topic}</option>
					))}
				</select>
			</label>
			<label>
				<T>Tell me about it</T>
				<textarea name="body" rows={4} required maxLength={1500} aria-invalid={missing.includes("body") || undefined}
					aria-describedby={missing.includes("body") ? "body-problem" : undefined} className={`${field} resize-y`} />
			</label>
			{missing.includes("body") && (
				<p id="body-problem" className={`-mt-6 ${problem}`}>
					<T>Write at least a sentence, so I know what you need.</T>
				</p>
			)}
			<div className="flex flex-wrap gap-3">
				<button type="submit" data-via="email" className={`${button} bg-signal text-ink hover:bg-chalk`}>
					<T>Open in my email app</T>
				</button>
				<button type="submit" data-via="whatsapp" className={`${button} border border-panel-muted hover:border-signal hover:text-signal`}>
					<T>Open in WhatsApp</T>
				</button>
			</div>
			<div role="status">
				{ready && (
					<div className="flex flex-col items-start gap-3 border-t border-panel-seam pt-6">
						<p className="max-w-[44ch]">
							{ready.via === "email" ? (
								<T>
									Your message is ready in your email app. Press send there. If nothing opened, copy the message and send it to{" "}
									<Var>{email}</Var>.
								</T>
							) : (
								<T>Your message is ready in WhatsApp. Press send there. If nothing opened, copy the message instead.</T>
							)}
						</p>
						<button
							type="button"
							onClick={() => navigator.clipboard.writeText(ready.text).then(() => setCopied(true), () => setCopied(false))}
							className="min-h-11 font-bold underline underline-offset-4 hover:text-signal"
						>
							{copied ? <T>Message copied</T> : <T>Copy the message</T>}
						</button>
					</div>
				)}
			</div>
		</form>
	);
}
