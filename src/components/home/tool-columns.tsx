"use client";

import { classNames } from "@/components/ui/class-names";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { SpecificationFrame } from "@/components/ui/specification-list";
import { StatusText } from "@/components/ui/status-text";
import { groupByCategory, splitIntoColumns } from "./catalog-summary";
import { useListedTools } from "./listed-tools";

/** Every listed tool under its category, or one sentence on why there is none. */
export function ToolColumns() {
	const tools = useListedTools();
	const groups = groupByCategory(tools ?? []);
	const emptySentence = tools
		? "No tools are listed yet. Sign in to list the first one."
		: "The list is not available right now.";

	return (
		<>
			{/* On a phone it takes 8px of the page's right padding, or one word stands alone on a second line. */}
			<p className="mt-6 max-w-96 text-small text-ink-muted max-md:-mr-2">
				{groups.length > 0 ? "Sign in to see who lends each tool and the dates it is free." : emptySentence}
			</p>
			<div className="mt-12 xl:grid xl:grid-cols-7 xl:gap-x-10 2xl:gap-x-12">
				{splitIntoColumns(groups).map((column, columnIndex) => (
					<div key={columnIndex} className={columnIndex === 0 ? "xl:col-span-4" : "xl:col-span-3"}>
						{column.map((group) => (
							<div key={group.category} id={group.anchorId} className="mb-12 scroll-mt-8">
								<h3 className="text-heading">{group.name}</h3>
								<SpecificationFrame asChild className="mt-4">
									<ul>
										{group.tools.map((tool, index) => {
											const status = STATUS_DISPLAY.TOOL[tool.isOnLoan ? "on-loan" : "available"];

											return (
												// Two neighbors can list tools of the same name.
												<li
													key={`${tool.name} ${index}`}
													className={classNames(
														"flex flex-wrap items-baseline justify-between gap-x-4 py-2.5",
														tool.isOnLoan && "text-ink-muted",
													)}
												>
													<span className="min-w-0 wrap-anywhere">{tool.name}</span>{" "}
													<StatusText tone={status.tone} className="ml-auto">
														{status.label}
													</StatusText>
												</li>
											);
										})}
									</ul>
								</SpecificationFrame>
							</div>
						))}
					</div>
				))}
			</div>
		</>
	);
}
