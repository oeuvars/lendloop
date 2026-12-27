"use client";

import Link from "next/link";
import { useId } from "react";
import { buttonVariants } from "@/components/ui/button";
import { classNames } from "@/components/ui/class-names";
import { Subheading } from "@/components/ui/heading";
import { ToolPicture } from "@/components/ui/tool/tool-picture";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import type { ToolSummary } from "../../../../shared/types";
import { HOME_WORDS } from "./constants";

/** The other tools that can be borrowed today, a link each. */
export function AlsoFree({ tools }: { tools: ToolSummary[] }) {
	const titleId = useId();

	return (
		<section
			data-slot="also-free"
			aria-labelledby={titleId}
			className="min-w-0 border-b px-6 py-8 pane-wide:px-10 pane-wide:py-9 @min-[75rem]/pane:border-r @min-[75rem]/pane:border-b-0"
		>
			<Subheading id={titleId} className="text-title">
				{HOME_WORDS.ALSO_FREE_TITLE}
			</Subheading>
			<ul className="@container/list mt-5.5">
				{tools.map((tool) => (
					<li key={tool.toolId} className="border-t">
						<Link
							href={paths.tool(tool.toolId)}
							className="group -mx-2 grid min-h-23 grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-4.5 rounded-panel px-2 transition-[background-color] duration-100 ease-out hover:bg-surface @max-[22rem]/list:grid-cols-[7rem_minmax(0,1fr)]"
						>
							<ToolPicture tool={tool} aria-hidden="true" className="h-18.5 w-26 text-ink-muted [&_path]:[vector-effect:non-scaling-stroke]" />
							<span className="grid min-w-0 gap-1 py-3 wrap-anywhere">
								<span className="text-heading underline-offset-4 group-hover:underline">{tool.name}</span>
								{/* Two boxes, so a narrow row breaks before the name and not inside it. */}
								<span className="text-data-small text-ink-muted">
									<span className="inline-block">{`${CATEGORY_DISPLAY.NAMES[tool.category]},`}</span>{" "}
									<span className="inline-block">{neighborNames.describe(tool.lender)}</span>
								</span>
							</span>
							<span
								className={classNames(
									buttonVariants({ variant: "secondary", size: "small" }),
									"transition-[background-color,border-color,color] duration-150 ease-(--ease-ui) group-hover:border-volt group-hover:bg-volt group-hover:text-on-volt group-hover:opacity-100",
									// The whole row is the link, so a narrow list does without the mark.
									"@max-[22rem]/list:hidden",
								)}
							>
								{HOME_WORDS.ASK}
							</span>
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
