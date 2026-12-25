"use client";

import type { ReactNode } from "react";
import { useDates } from "@/components/shell/use-dates";
import { Fact, FactList } from "@/components/ui/fact-list";
import { TextLink } from "@/components/ui/text-link";
import type { Loan } from "../../../shared/types";

/** The facts of one loan, and after them whatever `children` adds. */
export function LoanFacts({
	loan,
	email,
	children,
}: {
	loan: Loan;
	/** The other party's address, when the reader may see it. */
	email: string | null;
	/** More `Fact`s. */
	children?: ReactNode;
}) {
	const dates = useDates();

	return (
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
			{children}
		</FactList>
	);
}
