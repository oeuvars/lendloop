import { STATUS_DISPLAY } from "@/components/ui/constants";
import { CountBadge } from "@/components/ui/count-badge";
import { Fact, FactList } from "@/components/ui/fact-list";
import { StageCount } from "@/components/ui/stage-count";
import { StatusText } from "@/components/ui/status-text";
import { VoltLabel } from "@/components/ui/volt-label";
import { SECTIONS, STATUS_SPECIMENS } from "./constants";
import { Section, Specimen } from "./specimen";

/** Statuses in words, and counts. */
export function StatusSection() {
	return (
		<Section section={SECTIONS.STATUS}>
			<Specimen title="Tones, medium and small">
				{() => (
					<FactList>
						{STATUS_SPECIMENS.TONES.map((tone) => (
							<Fact key={tone} term={tone}>
								<span className="flex flex-wrap items-baseline gap-x-6">
									<StatusText tone={tone}>Back Thu 14</StatusText>
									<StatusText tone={tone} size="small">
										Back Thu 14
									</StatusText>
								</span>
							</Fact>
						))}
					</FactList>
				)}
			</Specimen>
			<Specimen title="Loan statuses">
				{() => (
					<FactList>
						{Object.entries(STATUS_DISPLAY.LOAN).map(([status, { label, tone }]) => (
							<Fact key={status} term={status}>
								<StatusText tone={tone}>{label}</StatusText>
							</Fact>
						))}
					</FactList>
				)}
			</Specimen>
			<Specimen title="Count badge and volt label">
				{() => (
					<>
						<div className="flex flex-wrap items-center gap-4">
							<CountBadge count={1} label="1 pending request" />
							<CountBadge count={3} label="3 pending requests" />
							<CountBadge count={12} label="12 pending requests" />
							<CountBadge count={3} label="3 pending requests" size="large" />
							<CountBadge count={12} label="12 pending requests" size="large" />
							<CountBadge count={0} label="No pending requests" />
							<p className="text-small text-ink-muted">A count of zero draws nothing.</p>
						</div>
						<p className="mt-6 pl-1.5">
							<VoltLabel size="data">Trusted Lender</VoltLabel>
						</p>
					</>
				)}
			</Specimen>
			<Specimen title="Stage counts: plain, zero, trouble and capped">
				{() => (
					<ul className="grid grid-cols-2 gap-x-6 overflow-x-clip md:grid-cols-4">
						<StageCount name="Sent" count={148} meaning="Delivered" />
						<StageCount name="Queued" count={0} meaning="Waiting to send" />
						<StageCount name="Dead" count={1} meaning="Gave up" isTrouble />
						<StageCount name="Claimed" count={1000} isCapped meaning="Sending now" />
					</ul>
				)}
			</Specimen>
		</Section>
	);
}
