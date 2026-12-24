import "../globals.css";
import { Analytics } from "@vercel/analytics/next";
import { GTProvider, T } from "gt-next";
import { getGT, getLocale, getLocaleDirection } from "gt-next/server";
import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono, Noto_Sans_Arabic } from "next/font/google";
import { ThemeProvider } from "next-themes";
import Contact from "@/components/layout/Contact";
import GridOverlay from "@/components/layout/GridOverlay";
import Header from "@/components/layout/Header";
import PageTransition from "@/components/motion/PageTransition";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { CONTACT, LOCALES, SITE_URL } from "@/lib/site";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo" });
const martian = Martian_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-martian" });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-arabic", preload: false });

export function generateStaticParams() {
	return LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata(): Promise<Metadata> {
	const t = await getGT();
	const locale = await getLocale();
	const title = t`Jolomi Taiwo, full-stack developer`;
	const description = t`Full-stack developer in Abuja. I turn designs into fast, careful web products with Next.js and TypeScript.`;
	return {
		metadataBase: new URL(SITE_URL),
		title: { template: "%s | Jolomi Taiwo", default: title },
		description,
		authors: [{ name: CONTACT.name, url: SITE_URL }],
		openGraph: {
			type: "website",
			siteName: CONTACT.name,
			title,
			description,
			locale,
			images: [{ url: "/og.png", width: 1200, height: 630, alt: title }],
		},
		twitter: { card: "summary_large_image", creator: "@jolomitee" },
	};
}

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#eceeee" },
		{ media: "(prefers-color-scheme: dark)", color: "#121516" },
	],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
	const locale = await getLocale();
	return (
		<html
			lang={locale}
			dir={await getLocaleDirection()}
			className={`${archivo.variable} ${martian.variable} ${arabic.variable}`}
			suppressHydrationWarning
		>
			<body className="relative isolate">
				{/* Lets CSS hold the hero back only when scripts are there to bring it in, and only once per visit. */}
				<script
					dangerouslySetInnerHTML={{
						__html: 'document.documentElement.classList.add("js");try{if(sessionStorage.getItem("intro"))document.documentElement.classList.add("intro-seen")}catch{}',
					}}
				/>
				<GTProvider>
					<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
						<SmoothScroll>
							<PageTransition>
								<a
									href="#main"
									className="fixed start-4 top-4 z-60 -translate-y-24 bg-signal px-4 py-3 font-bold text-ink focus:translate-y-0"
								>
									<T>Skip to content</T>
								</a>
								<GridOverlay />
								<Header />
								<main id="main" tabIndex={-1} className="outline-none">
									{children}
								</main>
								<Contact />
							</PageTransition>
						</SmoothScroll>
					</ThemeProvider>
				</GTProvider>
				<Analytics />
			</body>
		</html>
	);
}
