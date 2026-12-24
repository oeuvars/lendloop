import { STATUS_DISPLAY } from "@/components/ui/constants";
import {
	DataTable,
	DataTableBody,
	DataTableCell,
	DataTableHead,
	DataTableHeader,
	DataTableRow,
	DataTableRowHeader,
} from "@/components/ui/data-table";
import { StatusText } from "@/components/ui/status-text";
import { SAMPLE_LOANS, SECTIONS } from "./constants";
import { formatShortRange } from "./dates";
import { LoanList } from "./loan-list";
import { Section, Specimen } from "./specimen";
import type { SampleLoan } from "./types";

export function RecordsSection() {
	// The admin sees both parties. The sample caller, Priya N., is the other side of each loan.
	const allLoans = [
		...SAMPLE_LOANS.INCOMING.map((loan: SampleLoan) => ({ ...loan, borrower: loan.person, lender: "Priya N." })),
		...SAMPLE_LOANS.MINE.map((loan: SampleLoan) => ({ ...loan, borrower: "Priya N.", lender: loan.person })),
	];

	return (
		<Section section={SECTIONS.RECORDS}>
			<Specimen title="Incoming requests" isStacked>
				{(theme) => <LoanList loans={SAMPLE_LOANS.INCOMING} side="incoming" toasterId={theme} />}
			</Specimen>
			<Specimen title="My requests" isStacked>
				{(theme) => <LoanList loans={SAMPLE_LOANS.MINE} side="mine" toasterId={theme} />}
			</Specimen>
			<Specimen title="Admin table">
				<DataTable caption="All loans">
					<DataTableHeader>
						<DataTableRow>
							<DataTableHead>Tool</DataTableHead>
							<DataTableHead>Borrower</DataTableHead>
							<DataTableHead>Lender</DataTableHead>
							<DataTableHead>Dates</DataTableHead>
							<DataTableHead>Status</DataTableHead>
						</DataTableRow>
					</DataTableHeader>
					<DataTableBody>
						{allLoans.map((loan) => {
							const { label, tone } = STATUS_DISPLAY.LOAN[loan.status];

							return (
								<DataTableRow key={loan.tool}>
									<DataTableRowHeader className="whitespace-nowrap">{loan.tool}</DataTableRowHeader>
									<DataTableCell className="whitespace-nowrap">{loan.borrower}</DataTableCell>
									<DataTableCell className="whitespace-nowrap">{loan.lender}</DataTableCell>
									<DataTableCell className="whitespace-nowrap text-data">{formatShortRange(loan)}</DataTableCell>
									<DataTableCell className="whitespace-nowrap">
										<StatusText tone={tone}>{label}</StatusText>
									</DataTableCell>
								</DataTableRow>
							);
						})}
					</DataTableBody>
				</DataTable>
			</Specimen>
		</Section>
	);
}
