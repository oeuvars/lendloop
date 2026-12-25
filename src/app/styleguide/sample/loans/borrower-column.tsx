"use client";

import { useDates } from "@/components/shell/use-dates";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { Fact, FactList } from "@/components/ui/fact-list";
import { TextLink } from "@/components/ui/text-link";
import { toast } from "@/components/ui/toast";
import { neighborNames } from "@/lib/neighbors";
import type { IncomingLoan } from "../../../../../shared/types";

/** What a lender can do about an approved loan. Nothing to show for any other. */
export function LoanButtons({ loan, className }: { loan: IncomingLoan; className?: string }) {
	const { today } = useDates();
	const { firstName, email } = loan.borrower;
	if (loan.status !== "approved") return null;

	return (
		<ButtonRow className={className}>
			{loan.startDate <= today && (
				<Button
					type="button"
					onClick={() => toast.message(`${loan.tool.name} marked returned. ${firstName} gets an email.`)}
				>
					Mark returned
				</Button>
			)}
			{email && (
				<Button asChild variant="secondary">
					<a href={`mailto:${email}`}>Email {firstName}</a>
				</Button>
			)}
		</ButtonRow>
	);
}

/** Who has the tool or had it, and since when. */
export function BorrowerColumn({ loan }: { loan: IncomingLoan }) {
	const dates = useDates();
	const { email } = loan.borrower;

	return (
		<DetailColumn title={neighborNames.describe(loan.borrower)}>
			<FactList>
				{email && (
					<Fact term="Email">
						<TextLink href={`mailto:${email}`}>{email}</TextLink>
					</Fact>
				)}
				<Fact term="Dates">{dates.long(loan)}</Fact>
				<Fact term="Length">{dates.length(loan)}</Fact>
				<Fact term="Asked">{dates.moment(loan.requestedAt)}</Fact>
				{loan.returnedAt !== null && <Fact term="Returned">{dates.moment(loan.returnedAt)}</Fact>}
			</FactList>
			{/* A narrow pane puts the buttons of a late loan above the columns, where they are seen first. */}
			<LoanButtons loan={loan} className={loan.isOverdue ? "pane-narrow:hidden" : undefined} />
		</DetailColumn>
	);
}
