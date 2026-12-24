/** Interface translations are generated files, committed under public/_gt. */
export default async function loadTranslations(locale: string) {
	try {
		return (await import(`./public/_gt/${locale}.json`)).default;
	} catch {
		return {};
	}
}
