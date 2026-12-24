import { STATUS_DISPLAY } from "@/components/ui/constants";
import { SpecificationFrame, SpecificationList, SpecificationRow } from "@/components/ui/specification-list";
import { StatusText } from "@/components/ui/status-text";
import { LISTING_LIMITS, LOAN_POLICY } from "../../../shared/constants";
import { SAMPLE_BOOKINGS, SAMPLE_CATALOG, SECTIONS } from "./constants";
import { formatShortRange } from "./dates";
import { Section, Specimen } from "./specimen";

export function SpecificationSection() {
	const powerTools = SAMPLE_CATALOG.TOOLS.filter((tool) => tool.category === "power-tools");

	return (
		<Section section={SECTIONS.SPECIFICATIONS}>
			<Specimen title="Inline">
				<SpecificationList>
					<SpecificationRow term="Category">Power tools</SpecificationRow>
					<SpecificationRow term="Condition">Good</SpecificationRow>
					<SpecificationRow term="Lender">Asha K.</SpecificationRow>
					<SpecificationRow term="Today">
						<StatusText>{STATUS_DISPLAY.TOOL.available.label}</StatusText>
					</SpecificationRow>
					<SpecificationRow term="Booked">
						{SAMPLE_BOOKINGS.RANGES.map(formatShortRange).join(", ")}
					</SpecificationRow>
				</SpecificationList>
			</Specimen>
			<Specimen title="One line per fact">
				<SpecificationList layout="line">
					<SpecificationRow term="Loan length">Up to {LOAN_POLICY.MAX_RANGE_DAYS} days</SpecificationRow>
					<SpecificationRow term="Starts">Within {LOAN_POLICY.MAX_LEAD_DAYS} days</SpecificationRow>
					<SpecificationRow term="Open requests">Up to {LOAN_POLICY.MAX_OPEN_REQUESTS} at a time</SpecificationRow>
					<SpecificationRow term="Tool name">
						{LISTING_LIMITS.NAME_MIN_LENGTH} to {LISTING_LIMITS.NAME_MAX_LENGTH} characters
					</SpecificationRow>
				</SpecificationList>
			</Specimen>
			<Specimen title="Framed list">
				<SpecificationFrame asChild>
					<ul>
						{powerTools.map((tool) => {
							const { label, tone } = STATUS_DISPLAY.TOOL[tool.isOnLoan ? "on-loan" : "available"];

							return (
								<li key={tool.name} className="flex justify-between gap-4 py-2.5">
									{tool.name}
									<StatusText tone={tone}>{label}</StatusText>
								</li>
							);
						})}
					</ul>
				</SpecificationFrame>
			</Specimen>
		</Section>
	);
}
