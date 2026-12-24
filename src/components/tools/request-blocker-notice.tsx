import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { RequestBlocker } from "@/lib/booking/types";
import { loanDates } from "@/lib/dates";
import { neighborNames } from "@/lib/neighbors";
import { APP_ROUTES } from "@/lib/routes/constants";
import { LOAN_POLICY } from "../../../shared/constants";
import type { Neighbor } from "../../../shared/types";

/** Why this person has no request form here, and where to go instead. */
export function RequestBlockerNotice({ blocker, lender }: { blocker: RequestBlocker; lender: Neighbor }) {
	const isOwnTool = blocker.kind === "own-tool";
	const link = (
		<Button asChild variant="secondary">
			<Link href={isOwnTool ? APP_ROUTES.LISTINGS : APP_ROUTES.REQUESTS}>
				{isOwnTool ? "Go to my listings" : "See my requests"}
			</Link>
		</Button>
	);

	switch (blocker.kind) {
		case "own-tool":
			return (
				<Notice title="This is your tool" action={link}>
					You manage it from your listings.
				</Notice>
			);
		case "already-requested":
			return (
				<Notice title="You have asked to borrow this" action={link}>
					{loanDates.describeRange(blocker.dates)}. {neighborNames.describe(lender)} has not
					answered yet.
				</Notice>
			);
		case "too-many-requests":
			return (
				<Notice title={`You have ${LOAN_POLICY.MAX_OPEN_REQUESTS} requests waiting`} action={link}>
					Wait for an answer or cancel one before you ask for another.
				</Notice>
			);
	}
}
