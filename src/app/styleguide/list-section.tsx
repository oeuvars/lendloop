import { Subheading } from "@/components/ui/heading";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { QueueNote } from "@/components/ui/queue/queue-note";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import { loanDates } from "@/lib/dates";
import { loanBook } from "@/lib/loans";
import { SAMPLE_CLOCK, SAMPLE_RANGES, SAMPLE_TOOLS, SECTIONS } from "./constants";
import { LinkGuard } from "./link-guard";
import { PagedRows } from "./paged-rows";
import { Section, Specimen } from "./specimen";
import { SpecimenPane } from "./specimen-pane";

/** Rows in every state, and a group that has none yet. */
function Rows() {
	const dates = loanDates.at(SAMPLE_CLOCK.NOW);
	const [drill, sander, socketSet, tapeMeasure, torch] = SAMPLE_TOOLS.PICTURED;
	const [ladder, mixer] = SAMPLE_TOOLS.DRAWN;

	return (
		<>
			<QueueGroup title="To answer">
				<QueueItem
					href="/incoming/sander"
					isOpened
					disc={<ToolDisc tool={sander} />}
					title={sander.name}
					line="Ravi M."
					status={dates.short(SAMPLE_RANGES.ASKED)}
				/>
				<QueueItem
					href="/incoming/socket-set"
					disc={<ToolDisc tool={socketSet} />}
					title={socketSet.name}
					line="Meera S."
					status="Requested"
					tone="pending"
				/>
				<QueueItem
					href="/incoming/drill"
					disc={<ToolDisc tool={drill} />}
					title={drill.name}
					line="Daniel O."
					status={loanBook.describeLateness(2)}
					tone="alert"
				/>
				<QueueItem
					href="/incoming/ladder"
					disc={<ToolDisc tool={ladder} />}
					title={ladder.name}
					line={`Tom H., ${dates.short(SAMPLE_RANGES.OUT)}`}
					status="Returned"
					tone="quiet"
				/>
				<QueueItem
					href="/incoming/torch"
					disc={<ToolDisc tool={torch} />}
					title={torch.name}
					line="No status"
				/>
				<QueueItem
					href="/incoming/tape-measure"
					disc={<ToolDisc tool={tapeMeasure} />}
					title={tapeMeasure.name}
					status={`Back ${dates.day(SAMPLE_RANGES.OUT.endDate)}`}
				/>
				<QueueItem
					href="/incoming/mixer"
					disc={<ToolDisc tool={mixer} />}
					title="Stand mixer with a dough hook, two whisks, a splash guard and a spare bowl"
					line="Meera Srinivasan-Raghunathan of the corner house"
					status={dates.short(SAMPLE_RANGES.ACROSS_MONTHS)}
				/>
			</QueueGroup>
			<QueueGroup title="Coming up">
				<QueueNote>What to hand over and what to give back.</QueueNote>
			</QueueGroup>
		</>
	);
}

/** The pieces of a list pane. */
export function ListSection() {
	return (
		<Section section={SECTIONS.LIST}>
			<Specimen title="Groups and rows">
				{() => (
					<LinkGuard>
						<SpecimenPane kind="list">
							<Rows />
						</SpecimenPane>
					</LinkGuard>
				)}
			</Specimen>
			<Specimen title="The same on a phone">
				{() => (
					<LinkGuard>
						<SpecimenPane kind="list" isNarrow>
							<Rows />
						</SpecimenPane>
					</LinkGuard>
				)}
			</Specimen>
			<Specimen title="More rows to load">
				{() => (
					<LinkGuard>
						<SpecimenPane kind="list">
							<PagedRows />
						</SpecimenPane>
					</LinkGuard>
				)}
			</Specimen>
			<Specimen title="Nothing in the list">
				{() => (
					<SpecimenPane kind="list">
						{/* The app hides this from 64rem of window, where the pane beside the list says it. */}
						<EmptyQueue className="lg:block">
							<Subheading className="text-title text-balance">No one has asked yet</Subheading>
							<p className="mt-3">Requests for your tools show up here for you to approve or decline.</p>
						</EmptyQueue>
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Loading">
				{() => (
					<SpecimenPane kind="list">
						<QueueSkeleton label="Loading your loans" />
					</SpecimenPane>
				)}
			</Specimen>
		</Section>
	);
}
