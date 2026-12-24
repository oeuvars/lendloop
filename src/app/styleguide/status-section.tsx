import { STATUS_DISPLAY } from "@/components/ui/constants";
import { CountBadge } from "@/components/ui/count-badge";
import { SpecificationList, SpecificationRow } from "@/components/ui/specification-list";
import { StatusText } from "@/components/ui/status-text";
import { SECTIONS } from "./constants";
import { Section, Specimen } from "./specimen";

export function StatusSection() {
	return (
		<Section section={SECTIONS.STATUS}>
			<Specimen title="Loan statuses">
				<SpecificationList>
					{Object.entries(STATUS_DISPLAY.LOAN).map(([status, { label, tone }]) => (
						<SpecificationRow key={status} term={status}>
							<StatusText tone={tone}>{label}</StatusText>
						</SpecificationRow>
					))}
				</SpecificationList>
			</Specimen>
			<Specimen title="Availability">
				<SpecificationList>
					{Object.entries(STATUS_DISPLAY.TOOL).map(([availability, { label, tone }]) => (
						<SpecificationRow key={availability} term={availability}>
							<StatusText tone={tone}>{label}</StatusText>
						</SpecificationRow>
					))}
				</SpecificationList>
			</Specimen>
			<Specimen title="Count badge">
				<div className="flex flex-wrap items-center gap-4">
					<CountBadge count={1} label="1 pending request" />
					<CountBadge count={3} label="3 pending requests" />
					<CountBadge count={12} label="12 pending requests" />
					<CountBadge count={0} label="No pending requests" />
					<p className="text-small text-ink-muted">A count of zero draws nothing.</p>
				</div>
			</Specimen>
		</Section>
	);
}
