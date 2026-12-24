import { locale } from "next/root-params";

/** gt-next asks this for the request locale. Reading it from the URL keeps pages static. */
export default async function getLocale(): Promise<string> {
	return (await locale()) ?? "en";
}
