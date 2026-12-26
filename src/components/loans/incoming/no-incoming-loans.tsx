import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Heading, Subheading } from "@/components/ui/heading";
import { Notice } from "@/components/ui/notice";
import { QUEUE_GROUPS } from "@/lib/loans/constants";
import { APP_ROUTES } from "@/lib/routes/constants";

/** Nobody has asked for a tool yet. */
export function NoIncomingLoans({
	hasHeadingAbove = false,
}: {
	/** Set where a heading stands over the notice, as over a list. */
	hasHeadingAbove?: boolean;
}) {
	const Title = hasHeadingAbove ? Subheading : Heading;

	return (
		<Notice
			title={<Title>No requests for your tools</Title>}
			className="max-w-md"
			action={
				<Button asChild variant="secondary" size="small">
					<Link href={APP_ROUTES.LISTING_NEW}>List a tool</Link>
				</Button>
			}
		>
			{QUEUE_GROUPS.TO_ANSWER.note}
		</Notice>
	);
}
