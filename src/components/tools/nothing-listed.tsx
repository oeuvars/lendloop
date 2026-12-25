import Link from "next/link";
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
						<Link href={paths.tools()} scroll={false}>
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
