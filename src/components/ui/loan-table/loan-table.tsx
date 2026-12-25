import type { ComponentProps } from "react";
import { classNames } from "../class-names";
import { LOAN_TABLE } from "./constants";

/**
 * Every loan with both its people, one `LoanLine` each. From 56rem of pane width it is a table of
 * columns that give way together, where the dates and the status keep the room their words need. Under
 * that each loan is a block, and the column titles are there for a screen reader only. `label` names
 * the table.
 */
export function LoanTable({
	label,
	className,
	children,
	...props
}: Omit<ComponentProps<"div">, "role" | "aria-label"> & { label: string }) {
	return (
		// Roles are set by hand, because a browser drops those of a table that is laid out as a grid.
		<div
			data-slot="loan-table"
			role="table"
			aria-label={label}
			className={classNames(
				"@min-[56rem]/pane:grid @min-[56rem]/pane:grid-cols-[minmax(0,212fr)_minmax(0,178fr)_minmax(0,178fr)_minmax(max-content,140fr)_minmax(max-content,116fr)_minmax(0,260fr)] @min-[56rem]/pane:gap-x-3",
				className,
			)}
			{...props}
		>
			<div
				role="row"
				className="border-b border-ink pb-2 text-small text-ink-muted @max-[56rem]/pane:sr-only @min-[56rem]/pane:col-span-full @min-[56rem]/pane:grid @min-[56rem]/pane:grid-cols-subgrid"
			>
				<span role="columnheader">{LOAN_TABLE.TOOL}</span>
				<span role="columnheader">{LOAN_TABLE.BORROWER}</span>
				<span role="columnheader">{LOAN_TABLE.LENDER}</span>
				<span role="columnheader">{LOAN_TABLE.DATES}</span>
				<span role="columnheader">{LOAN_TABLE.STATUS}</span>
				<span role="columnheader">{LOAN_TABLE.MESSAGES}</span>
			</div>
			{children}
		</div>
	);
}
