import { STATUS_DISPLAY } from "@/components/ui/constants";
import { RecordList, RecordRow } from "@/components/ui/record-list";
import { StatusText } from "@/components/ui/status-text";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { formatShortRange } from "./dates";
import { LoanActions } from "./loan-actions";
import type { LoanSide, SampleLoan, SpecimenTheme } from "./types";

function hasAction(loan: SampleLoan, side: LoanSide) {
	if (side === "mine") return Boolean(loan.canCancel);
	return loan.status === "requested" || loan.status === "approved" || loan.status === "overdue";
}

/** Loans with their status, activity, and, when `toasterId` is given, their actions. */
export function LoanList({
	loans,
	side,
	toasterId,
}: {
	loans: readonly SampleLoan[];
	side: LoanSide;
	toasterId?: SpecimenTheme;
}) {
	return (
		<RecordList>
			{loans.map((loan) => {
				const { label, tone } = STATUS_DISPLAY.LOAN[loan.status];

				return (
					<RecordRow
						key={loan.tool}
						title={loan.tool}
						details={
							<>
								<span>{formatShortRange(loan)}</span>
								<span>{CATEGORY_DISPLAY.NAMES[loan.category]}</span>
								<span>{loan.person}</span>
								{loan.email && <span className="wrap-anywhere normal-case">{loan.email}</span>}
								{loan.daysLate && <span className="text-signal">{loan.daysLate} days late</span>}
							</>
						}
						status={<StatusText tone={tone}>{label}</StatusText>}
						actions={
							toasterId && hasAction(loan, side) ? (
								<LoanActions loan={loan} side={side} toasterId={toasterId} />
							) : undefined
						}
						footer={
							<ul className="text-small text-ink-muted">
								{loan.activity.map((line) => (
									<li key={line}>{line}</li>
								))}
							</ul>
						}
					/>
				);
			})}
		</RecordList>
	);
}
