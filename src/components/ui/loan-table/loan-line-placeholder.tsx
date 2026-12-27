import { classNames } from "../class-names";
import { Skeleton } from "../skeleton";
import { LOAN_LINE_LAYOUT, LOAN_TABLE } from "./constants";

/** The borrower or the lender, as a name over an address. */
function PartyPlaceholder({ term, className }: { term: string; className: string }) {
	return (
		<div className={classNames(LOAN_LINE_LAYOUT.PARTY, className)}>
			<span className="text-small text-ink-muted @min-[56rem]/pane:hidden">{term}</span>
			<div className="min-w-0">
				<div className="flex h-[1lh] items-center">
					<Skeleton className="h-4 w-24 max-w-full" />
				</div>
				<div className="flex h-[1lh] items-center text-small">
					<Skeleton className="h-2.5 w-32 max-w-full" />
				</div>
			</div>
		</div>
	);
}

/** A still line of a `LoanTable`. The caller hides the table from screen readers. */
export function LoanLinePlaceholder() {
	return (
		<div data-slot="loan-line-placeholder" className={LOAN_LINE_LAYOUT.ROW}>
			<div className={LOAN_LINE_LAYOUT.TOOL}>
				<Skeleton className={classNames("size-10 shrink-0 rounded-full", LOAN_LINE_LAYOUT.DISC)} />
				<Skeleton className="h-4 w-28 max-w-full" />
			</div>
			<PartyPlaceholder term={LOAN_TABLE.BORROWER} className={LOAN_LINE_LAYOUT.BORROWER} />
			<PartyPlaceholder term={LOAN_TABLE.LENDER} className={LOAN_LINE_LAYOUT.LENDER} />
			<div className={LOAN_LINE_LAYOUT.DATES}>
				<div className="flex h-[1lh] items-center">
					<Skeleton className="h-3 w-24 max-w-full" />
				</div>
			</div>
			<div className={LOAN_LINE_LAYOUT.STATUS}>
				<div className="flex h-[1lh] items-center">
					<Skeleton className="h-3 w-16 max-w-full" />
				</div>
			</div>
			<div className={LOAN_LINE_LAYOUT.MESSAGES}>
				<div className="flex h-[1lh] grow items-center">
					<Skeleton className="h-2.5 w-40 max-w-full" />
				</div>
			</div>
		</div>
	);
}
