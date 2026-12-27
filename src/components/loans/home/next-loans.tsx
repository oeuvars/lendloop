"use client";

import { useId } from "react";
import { classNames } from "@/components/ui/class-names";
import { Subheading } from "@/components/ui/heading";
import { TextLink } from "@/components/ui/text-link";
import type { HomeDay } from "@/lib/loans/home/types";
import { APP_ROUTES } from "@/lib/routes/constants";
import { HOME_WORDS } from "./constants";
import { NextLoanRow } from "./next-loan-row";

/** The loans by the day that comes next, and the way to those that have no row. */
export function NextLoans({
	loans,
	otherLoanCounts,
	className,
}: {
	loans: HomeDay["nextLoans"];
	otherLoanCounts: HomeDay["otherLoanCounts"];
	className?: string;
}) {
	const titleId = useId();
	const { lender, borrower } = otherLoanCounts;
	const more = [
		{ count: lender, words: `${lender} more in Incoming`, href: APP_ROUTES.INCOMING },
		{ count: borrower, words: `${borrower} more in My requests`, href: APP_ROUTES.REQUESTS },
	].filter(({ count }) => count > 0);
	if (loans.length === 0 && more.length === 0) return null;

	return (
		<section data-slot="next-loans" aria-labelledby={titleId} className={classNames(className)}>
			<Subheading id={titleId} className="mb-2.5 text-title">
				{HOME_WORDS.NEXT_TITLE}
			</Subheading>
			<ul>
				{loans.map((row) => (
					<NextLoanRow key={row.own.loan.loanId} row={row} />
				))}
			</ul>
			{more.length > 0 && (
				<p className="flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-body">
					{more.map(({ words, href }) => (
						<TextLink key={href} href={href}>
							{words}
						</TextLink>
					))}
				</p>
			)}
		</section>
	);
}
