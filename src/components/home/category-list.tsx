"use client";

import { RegistrationMark } from "@/components/ui/registration-marks";
import { SpecificationFrame } from "@/components/ui/specification-list";
import { groupByCategory } from "./catalog-summary";
import { useListedTools } from "./listed-tools";

/**
 * The categories with how many of each are free, framed by marks on its column lines. A small
 * landscape screen has no room for it beside the drill, and the full list below repeats it.
 */
export function CategoryList() {
	const groups = groupByCategory(useListedTools() ?? []);
	if (groups.length === 0) return null;

	return (
		<nav aria-label="Categories" className="pointer-events-auto relative col-span-4 md:max-lg:landscape:hidden md:col-start-9 lg:col-span-3 lg:col-start-10">
			<RegistrationMark className="absolute -top-6 -left-[7px] hidden md:block md:max-xl:landscape:hidden" />
			<RegistrationMark className="absolute -top-6 -right-[7px] hidden md:block md:max-xl:landscape:hidden" />
			<SpecificationFrame asChild>
				<ul>
					{groups.map((group) => (
						<li key={group.category}>
							<a
								href={`#${group.anchorId}`}
								className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 underline-offset-4 hover:underline pointer-coarse:min-h-11"
							>
								<span>{group.name}</span>{" "}
								<span className="ml-auto text-ink-muted">
									{group.freeCount} of {group.tools.length} free
								</span>
							</a>
						</li>
					))}
				</ul>
			</SpecificationFrame>
		</nav>
	);
}
