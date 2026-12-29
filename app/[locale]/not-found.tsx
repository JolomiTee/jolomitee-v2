import { T } from "gt-next";
import { getGT } from "gt-next/server";
import PageTitle from "@/components/layout/PageTitle";
import TransitionLink from "@/components/motion/TransitionLink";

export default async function NotFound() {
	const t = await getGT();
	return (
		<>
			<PageTitle text={t`No page here`} />
			<div className="frame">
				<div className="flex flex-col items-start gap-6 px-2 pt-8 pb-24 lg:px-3">
					<p className="max-w-[40ch] text-lead">
						<T>The link may be old, or the address has a typo.</T>
					</p>
					<TransitionLink href="/projects" className="link font-semibold">
						<T>See all projects</T>
					</TransitionLink>
					<TransitionLink href="/" className="link font-semibold">
						<T>Go to the home page</T>
					</TransitionLink>
				</div>
			</div>
		</>
	);
}
