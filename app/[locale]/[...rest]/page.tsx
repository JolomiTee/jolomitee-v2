import { notFound } from "next/navigation";

/** Sends unknown addresses to the styled not-found page. */
export default function Page() {
	notFound();
}
