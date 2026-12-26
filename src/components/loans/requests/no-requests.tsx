import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Heading, Subheading } from "@/components/ui/heading";
import { Notice } from "@/components/ui/notice";
import { BORROWING_OFFER } from "@/lib/loans/constants";
import { APP_ROUTES } from "@/lib/routes/constants";

/** The person has not asked for a tool yet. */
export function NoRequests({
	hasHeadingAbove = false,
}: {
	/** Set where a heading stands over the notice, as over a list. */
	hasHeadingAbove?: boolean;
}) {
	const Title = hasHeadingAbove ? Subheading : Heading;

	return (
		<Notice
			title={<Title>No requests yet</Title>}
			className="max-w-md"
			action={
				<Button asChild variant="secondary" size="small">
					<Link href={APP_ROUTES.TOOLS}>Browse tools</Link>
				</Button>
			}
		>
			{BORROWING_OFFER.INVITATION}
		</Notice>
	);
}
