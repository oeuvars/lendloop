import { STATUS_DISPLAY } from "@/components/ui/constants";
import { LoanLine } from "@/components/ui/loan-table/loan-line";
import { LoanTable } from "@/components/ui/loan-table/loan-table";
import { loanDates } from "@/lib/dates";
import { loanBook } from "@/lib/loans";
import { SAMPLE_CLOCK, SAMPLE_TABLE, SECTIONS } from "./constants";
import { Section, Specimen } from "./specimen";
import { SpecimenPane } from "./specimen-pane";

function Table() {
	const dates = loanDates.at(SAMPLE_CLOCK.NOW);

	return (
		<LoanTable label="Every loan">
			{SAMPLE_TABLE.LOANS.map(({ tool, range, status, daysOverdue, ...loan }) => {
				const { label, tone } = STATUS_DISPLAY.LOAN[status];

				return (
					<LoanLine
						key={tool.name}
						tool={tool}
						dates={dates.short(range)}
						status={daysOverdue > 0 ? loanBook.describeLateness(daysOverdue) : label}
						tone={tone}
						{...loan}
					/>
				);
			})}
		</LoanTable>
	);
}

/** The table of every loan, wide and narrow. */
export function TableSection() {
	return (
		<Section section={SECTIONS.TABLE}>
			<Specimen title="In a wide pane. The button on a line opens its earlier messages" isStacked>
				{() => (
					<SpecimenPane>
						<Table />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="In a narrow pane">
				{() => (
					<SpecimenPane isNarrow>
						<Table />
					</SpecimenPane>
				)}
			</Specimen>
		</Section>
	);
}
