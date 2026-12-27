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
		<nav
			aria-label="Categories"
			className="pointer-events-auto relative col-span-4 motion-safe:animate-[ui-fade-in_240ms_ease-out_both] motion-reduce:animate-[ui-fade-in_150ms_ease-out_both] md:max-lg:landscape:hidden md:col-start-9 lg:col-span-3 lg:col-start-10"
		>
			<RegistrationMark className="absolute -top-6 -left-[7px] hidden md:block md:max-xl:landscape:hidden" />
			<RegistrationMark className="absolute -top-6 -right-[7px] hidden md:block md:max-xl:landscape:hidden" />
			<SpecificationFrame asChild>
				<ul className="group/cats">
					{groups.map((group) => (
						<li key={group.category}>
							<a
								href={`#${group.anchorId}`}
								className="group/cat flex min-h-8 flex-wrap items-center justify-between gap-x-2 transition-opacity duration-150 ease-(--ease-ui) group-hover/cats:opacity-60 hover:opacity-100! pointer-coarse:min-h-11"
							>
								<span className="underline-offset-4 group-hover/cat:underline">{group.name}</span>{" "}
								<span className="ml-auto tabular-nums">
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
