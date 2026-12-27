import { LoanLinePlaceholder } from "@/components/ui/loan-table/loan-line-placeholder";
import { LoanTable } from "@/components/ui/loan-table/loan-table";
import { LOAN_SCREEN } from "./constants";

/** The table of loans with its column titles and still lines. */
export function LoansPlaceholder() {
	return (
		<div role="status">
			<span className="sr-only">{LOAN_SCREEN.LOADING}</span>
			<div aria-hidden="true">
				<LoanTable label={LOAN_SCREEN.TABLE_NAME}>
					{Array.from(Array(LOAN_SCREEN.PLACEHOLDER_ROWS).keys(), (row) => (
						<LoanLinePlaceholder key={row} />
					))}
				</LoanTable>
			</div>
		</div>
	);
}
