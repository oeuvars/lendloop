import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Heading, Subheading } from "@/components/ui/heading";
import { Notice } from "@/components/ui/notice";
import { APP_ROUTES } from "@/lib/routes/constants";

/** What the section says to a person without a listing. */
export function NothingListed({
	hasHeadingAbove = false,
}: {
	/** Set where the list keeps its own heading over the notice. */
	hasHeadingAbove?: boolean;
}) {
	const Title = hasHeadingAbove ? Subheading : Heading;

	return (
		<Notice
			title={<Title>You have not listed a tool</Title>}
			className="max-w-sm"
			action={
				<Button asChild variant="secondary" size="small">
					<Link href={APP_ROUTES.LISTING_NEW} scroll={false}>
						List your first tool
					</Link>
				</Button>
			}
		>
			Add one and your neighbors can ask to borrow it.
		</Notice>
	);
}
