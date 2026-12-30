import "server-only";
import type { PortableTextBlock } from "@portabletext/react";
import { GTRuntime } from "generaltranslation/runtime";
import { getLocale } from "gt-next/server";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { DEFAULT_LOCALE } from "./site";
import ar from "./translations/ar.json";
import de from "./translations/de.json";
import es from "./translations/es.json";
import fr from "./translations/fr.json";
import it from "./translations/it.json";
import zh from "./translations/zh.json";

/** Translations kept in the repository, by English text. "bun run translate" adds new ones. */
const SAVED: Record<string, Record<string, string>> = { ar, de, es, fr, it, zh };

const BUILDING = process.env.NEXT_PHASE === "phase-production-build";
const TIMEOUT = 8_000;
const RETRY_AFTER = 300;

const { GT_API_KEY: apiKey, GT_PROJECT_ID: projectId } = process.env;
const gt = apiKey && projectId ? new GTRuntime({ apiKey, projectId }) : null;

async function request(text: string, locale: string): Promise<string> {
	const result = await gt!.translate(text, { sourceLocale: DEFAULT_LOCALE, targetLocale: locale }, TIMEOUT);
	if (result.success && typeof result.translation === "string") return result.translation;
	throw result;
}

// The running site keeps finished translations, so new text is only paid for once. Failures throw, so they are not kept.
const translate = unstable_cache(request, ["sanity-text"], { revalidate: false });

// Reading an entry with a short life gives the page that reads it the same short life.
const retrySoon = unstable_cache(async () => true, ["translation-retry"], { revalidate: RETRY_AFTER });

/**
 * Translates text written in Sanity into the page's language: from the saved
 * translations first, then by asking General Translation.
 * Builds never ask. They cannot see what the running site has kept, so each one would pay for the same text again.
 * Text without a translation stays in English, and the page tries again after a few minutes.
 */
export const translateContent = cache(async (text: string): Promise<string> => {
	const locale = await getLocale();
	if (!text.trim() || locale === DEFAULT_LOCALE) return text;
	const saved = SAVED[locale]?.[text];
	if (saved) return saved;
	if (!gt) return text;
	if (!BUILDING) {
		try {
			return await translate(text, locale);
		} catch (error) {
			console.error(`Sanity text left in English for ${locale}:`, error instanceof Error ? error.message : error);
		}
	}
	await retrySoon();
	return text;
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
