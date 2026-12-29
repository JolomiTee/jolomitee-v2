import { createClient, type QueryParams } from "@sanity/client";
import { apiVersion, dataset, projectId } from "../env";

export const client = createClient({
	projectId,
	dataset,
	apiVersion,
	// Next.js caches the responses; going to the API avoids caching a stale CDN copy.
	useCdn: false,
	perspective: "published",
});

const DAY = 60 * 60 * 24;

/** Cached for a day, or until the Sanity webhook clears the "sanity" tag. */
export function sanityFetch<T>(query: string, params: QueryParams = {}) {
	return client.fetch<T>(query, params, { next: { revalidate: DAY, tags: ["sanity"] } });
}
