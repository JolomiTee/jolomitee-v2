"use client";

import { T, useGT } from "gt-next";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

/** The label names the theme you will get. CSS picks it, so it is right before scripts load. */
export default function ThemeToggle({ className }: { className?: string }) {
	const { resolvedTheme, setTheme } = useTheme();
	const t = useGT();
	return (
		<button
			type="button"
			aria-label={t`Switch between light and dark`}
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
			className={cn("text-start hover:underline", className)}
		>
			<span className="dark:hidden">
				<T context="Colour theme">Dark</T>
			</span>
			<span className="hidden dark:inline">
				<T context="Colour theme">Light</T>
			</span>
		</button>
	);
}
