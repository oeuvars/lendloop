"use client";

import Link from "next/link";
import { usePaneFocus } from "@/components/shell/use-pane-focus";
import { Button } from "@/components/ui/button";
import { Heading, Subheading } from "@/components/ui/heading";
import { Notice } from "@/components/ui/notice";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import type { ToolCategory } from "../../../shared/types";

/** Why there is no tool to show, and what to do about it. */
export function NothingListed({
	category,
	hasHeadingAbove = false,
}: {
	category?: ToolCategory;
	/** Set in the list, which keeps its own heading over the notice. */
	hasHeadingAbove?: boolean;
}) {
	const Title = hasHeadingAbove ? Subheading : Heading;
	const { focusOpenedPane, focusListLink } = usePaneFocus();

	// The notice leaves with the category, and the focus would fall to the document with it.
	function keepFocus() {
		// Over the list of a phone the chip "All" takes the focus, because the list has it above the notice.
		// Everywhere else the opened pane takes it.
		if (hasHeadingAbove) focusListLink({ to: paths.tools() });
		else focusOpenedPane();
	}

	return (
		<Notice
			title={
				<Title>
					{category ? `Nothing in ${CATEGORY_DISPLAY.NAMES[category]} yet` : "No tools listed yet"}
				</Title>
			}
			className="max-w-md"
			action={
				<Button asChild variant="secondary" size="small">
					{category ? (
						<Link href={paths.tools()} scroll={false} onNavigate={keepFocus}>
							See all tools
						</Link>
					) : (
						<Link href={APP_ROUTES.LISTING_NEW}>List a tool</Link>
					)}
				</Button>
			}
		>
			{category
				? "Other categories may have what you need."
				: "List one and your neighbors can ask to borrow it."}
		</Notice>
	);
}
