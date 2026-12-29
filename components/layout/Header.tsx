import { T } from "gt-next";
import { getGT } from "gt-next/server";
import TransitionLink from "@/components/motion/TransitionLink";
import LocaleSwitcher from "./LocaleSwitcher";
import MobileMenu from "./MobileMenu";
import ThemeToggle from "./ThemeToggle";

const link = "flex h-full items-center ps-3 hover:underline";

export default async function Header() {
	const t = await getGT();
	return (
		<header className="frame relative z-30">
			<div className="flex h-15 items-center justify-between border-b border-rule lg:grid lg:h-16 lg:grid-cols-12">
				<TransitionLink href="/" className="flex h-full items-center ps-2 font-bold lg:col-span-4 lg:ps-3">
					JolomiTee
				</TransitionLink>
				<nav aria-label={t`Main`} className="hidden h-full lg:col-span-6 lg:grid lg:grid-cols-6">
					<TransitionLink href="/projects" className={link}>
						<T>Work</T>
					</TransitionLink>
					<TransitionLink href="/resume" className={`${link} whitespace-nowrap`}>
						<T>Resume</T>
					</TransitionLink>
					<a href="#contact" className={link}>
						<T>Contact</T>
					</a>
				</nav>
				<LocaleSwitcher className="hidden h-full ps-3 lg:block" />
				<ThemeToggle className="hidden h-full ps-3 lg:block" />
				<MobileMenu />
			</div>
		</header>
	);
}
