import "server-only";
import type { PortableTextBlock } from "@portabletext/react";
import { GTRuntime } from "generaltranslation/runtime";
import { getLocale } from "gt-next/server";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { DEFAULT_LOCALE } from "./site";

const BUILDING = process.env.NEXT_PHASE === "phase-production-build";
// A build can afford to wait and try again. A visitor cannot.
const ATTEMPTS = BUILDING ? 4 : 1;
const TIMEOUT = BUILDING ? 15_000 : 8_000;
const RETRY_AFTER = 300;

const { GT_API_KEY: apiKey, GT_PROJECT_ID: projectId } = process.env;
const gt = apiKey && projectId ? new GTRuntime({ apiKey, projectId }) : null;

async function request(text: string, locale: string): Promise<string> {
	let failure: unknown;
	for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
		try {
			const result = await gt!.translate(text, { sourceLocale: DEFAULT_LOCALE, targetLocale: locale }, TIMEOUT);
			if (result.success && typeof result.translation === "string") return result.translation;
			failure = result;
		} catch (error) {
			failure = error;
		}
		if (attempt < ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
	}
	throw failure;
}

// Finished translations are kept, so the same text is only paid for once. Failures throw, so they are not.
const translate = unstable_cache(request, ["sanity-text"], { revalidate: false });

// Reading an entry with a short life gives the page that reads it the same short life.
const retrySoon = unstable_cache(async () => true, ["translation-retry"], { revalidate: RETRY_AFTER });

/**
 * Translates text written in Sanity into the page's language.
 * Without a key, on an error or on a slow reply it returns the English text,
 * so a translation problem never breaks a page. The page then tries again after a few minutes.
 */
export const translateContent = cache(async (text: string): Promise<string> => {
	const locale = await getLocale();
	if (!gt || !text.trim() || locale === DEFAULT_LOCALE) return text;
	try {
		return await translate(text, locale);
	} catch (error) {
		console.error(`Sanity text left in English for ${locale}:`, error instanceof Error ? error.message : error);
		await retrySoon();
		return text;
	}
});

export const translateOptional = async (text: string | null) => (text ? translateContent(text) : null);

/** Translates each text run, keeping headings, links and emphasis in place. */
export async function translateBlocks(blocks: PortableTextBlock[]): Promise<PortableTextBlock[]> {
	return Promise.all(
		blocks.map(async (block) => {
			if (block._type !== "block" || !Array.isArray(block.children)) return block;
			const children = await Promise.all(
				block.children.map(async (child) =>
					typeof child.text === "string" ? { ...child, text: await translateContent(child.text) } : child,
				),
			);
			return { ...block, children } as PortableTextBlock;
		}),
	);
}
