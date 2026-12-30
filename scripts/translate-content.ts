/**
 * Saves translations of the text written in Sanity to lib/translations, so
 * builds never pay for them. Only text that is new or changed is sent to
 * General Translation, and text no longer used is dropped.
 *
 * Run "bun run translate" after changing text in Sanity, then commit the files.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@sanity/client";
import { GTRuntime } from "generaltranslation/runtime";
import { DEFAULT_LOCALE, LOCALES } from "../lib/site";
import { apiVersion, dataset, projectId } from "../sanity/env";

const { GT_API_KEY: apiKey, GT_PROJECT_ID: gtProject } = process.env;
if (!apiKey || !gtProject) throw new Error("GT_API_KEY and GT_PROJECT_ID are needed in .env.local");
const gt = new GTRuntime({ apiKey, projectId: gtProject });

// Every field that a page passes to lib/translate-content.ts. The site trims work descriptions, so they are trimmed here too.
const found = await createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" }).fetch<{
	asWritten: (string | null)[];
	descriptions: (string | null)[];
}>(`{
	"asWritten": [
		...*[_type == "projects" && status != "hidden"].summary,
		...*[_type == "projects" && status != "hidden"].video.description,
		...*[_type == "projects" && status != "hidden"].gallery[].caption,
		...*[_type == "projects" && status != "hidden"].body[_type == "block"].children[].text,
		...*[_id == "siteSettings"].headline,
		...*[_id == "siteSettings"].bio
	],
	"descriptions": *[_type == "experience" && hidden != true]{ "text": pt::text(description) }.text
}`);
const all = [...found.asWritten, ...found.descriptions.map((d) => d?.trim())];
const texts = [...new Set(all.filter((t): t is string => Boolean(t?.trim())))].sort();
if (!texts.length) throw new Error("Sanity returned no text, so nothing was changed");

for (const { code } of LOCALES) {
	if (code === DEFAULT_LOCALE) continue;
	const file = new URL(`../lib/translations/${code}.json`, import.meta.url);
	const saved: Record<string, string> = JSON.parse(readFileSync(file, "utf8"));
	const next: Record<string, string> = {};
	let added = 0;
	let failure = "";
	for (const text of texts) {
		if (saved[text]) {
			next[text] = saved[text];
			continue;
		}
		// After one failure the rest would fail too, most often because the monthly allowance is used up.
		if (failure) continue;
		try {
			const result = await gt.translate(text, { sourceLocale: DEFAULT_LOCALE, targetLocale: code }, 20_000);
			if (!result.success || typeof result.translation !== "string") throw new Error("error" in result ? String(result.error) : "No translation");
			next[text] = result.translation;
			added++;
		} catch (error) {
			failure = error instanceof Error ? error.message : String(error);
		}
	}
	writeFileSync(file, `${JSON.stringify(next, null, "\t")}\n`);
	const missing = texts.length - Object.keys(next).length;
	console.log(`${code}: ${added} added, ${missing} missing${failure ? ` (${failure})` : ""}`);
}
