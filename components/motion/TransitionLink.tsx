"use client";

import Link, { useLocalizeHref } from "gt-next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useTransitionTo } from "./PageTransition";

type Props = Omit<ComponentProps<"a">, "href"> & { href: string };

/** An ordinary link with the grid transition on plain left clicks. New tabs, hashes and the current page behave normally. */
export default function TransitionLink({ href, onClick, ...props }: Props) {
	const localize = useLocalizeHref();
	const go = useTransitionTo();

	function handleClick(event: MouseEvent<HTMLAnchorElement>) {
		onClick?.(event);
		if (event.defaultPrevented || event.button !== 0) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		if (props.target && props.target !== "_self") return;
		const url = new URL(localize(href), window.location.href);
		if (url.origin !== window.location.origin || url.hash || url.pathname === window.location.pathname) return;
		event.preventDefault();
		go(url.pathname + url.search);
	}

	return <Link href={href} onClick={handleClick} {...props} />;
}
