import type { ReactNode, Ref } from "react";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { RecordRow } from "@/components/ui/record-list";
import { StatusText } from "@/components/ui/status-text";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { loanDates } from "@/lib/dates";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import type { Loan, Neighbor } from "../../../shared/types";
import { LoanActivityList } from "./loan-activity-list";

/** A loan as either party reads it. The row can take focus when a button in it goes away. */
export function LoanRow({
	loan,
	person,
	email,
	isTrustedLender = false,
	href,
	actions,
	ref,
}: {
	loan: Loan;
	/** The other party. */
	person: Neighbor;
	email: string | null;
	isTrustedLender?: boolean;
	href?: string;
	actions?: ReactNode;
	ref: Ref<HTMLLIElement>;
}) {
	const { label, tone } = STATUS_DISPLAY.LOAN[loanBook.statusOf(loan)];

	return (
		<RecordRow
			ref={ref}
			tabIndex={-1}
			title={loan.tool.name}
			href={href}
			details={
				<>
					<span>{loanDates.describeRange(loan)}</span>
					<span>{CATEGORY_DISPLAY.NAMES[loan.tool.category]}</span>
					<span className="min-w-0 wrap-anywhere">{neighborNames.describe(person)}</span>
					{isTrustedLender && <span>Trusted Lender</span>}
					{email && (
						// Raised above the title link, which covers the whole row.
						<a
							href={`mailto:${email}`}
							className="relative z-10 min-w-0 normal-case underline underline-offset-4 wrap-anywhere pointer-coarse:-my-3 pointer-coarse:py-3"
						>
							{email}
						</a>
					)}
					{loan.isOverdue && (
						<span className="text-signal">{loanBook.describeLateness(loan.daysOverdue)}</span>
					)}
				</>
			}
			status={<StatusText tone={tone}>{label}</StatusText>}
			actions={actions}
			footer={loan.activity.length > 0 ? <LoanActivityList activity={loan.activity} /> : undefined}
		/>
	);
}
