import { T } from "gt-next";
import { getSkills } from "@/lib/content";

export default async function Stack() {
	const skills = await getSkills();
	const groups = [
		{ key: "interface", title: <T>Interface</T>, items: skills.interface },
		{ key: "data", title: <T>State and data</T>, items: skills.data },
		{ key: "backend", title: <T>Backend</T>, items: skills.backend },
		{ key: "services", title: <T context="Third-party services used in projects">Services</T>, items: skills.services },
	].filter((g) => g.items.length);
	if (!groups.length) return null;
	return (
		<section className="frame">
			<div className="border-rule py-18 max-lg:border-t lg:grid lg:grid-cols-12 lg:border-b lg:py-24">
				<h2 data-split className="px-2 pb-10 text-section font-bold lg:col-span-4 lg:ps-3 lg:pe-6">
					<T>What I build with</T>
				</h2>
				<div className="grid grid-cols-2 gap-y-10 lg:col-span-8 lg:grid-cols-4">
					{groups.map((g) => (
						<div key={g.key} data-rise className="flex flex-col gap-4 border-s border-seam bg-ground ps-3 lg:gap-6">
							<h3 className="text-lead font-bold">{g.title}</h3>
							<ul className="flex flex-col gap-2 font-mono text-label">
								{g.items.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
