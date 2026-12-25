import { DayStrip } from "@/components/ui/day-strip/day-strip";
import { SAMPLE_CLOCK, SAMPLE_STRIPS, SECTIONS } from "./constants";
import { DayWeeks } from "./day-week";
import { Section, Specimen } from "./specimen";
import { SpecimenPane } from "./specimen-pane";

function Strips() {
	return (
		<div className="flex flex-col gap-10">
			{Object.values(SAMPLE_STRIPS).map(({ title, ...strip }) => (
				<div key={title}>
					<p className="mb-3 text-small text-ink-muted">{title}</p>
					<DayStrip today={SAMPLE_CLOCK.TODAY} {...strip} />
				</div>
			))}
		</div>
	);
}

/** Strips that explain loans, and weeks to choose days in. */
export function DaysSection() {
	return (
		<Section section={SECTIONS.DAYS}>
			<Specimen title="Day strips in a wide pane" isStacked>
				{() => (
					<SpecimenPane>
						<Strips />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Day strips in a narrow pane">
				{() => (
					<SpecimenPane isNarrow>
						<Strips />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Weeks of buttons, in a wide pane" isStacked>
				{() => (
					<SpecimenPane>
						<DayWeeks />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Weeks of buttons, in a narrow pane">
				{() => (
					<SpecimenPane isNarrow>
						<DayWeeks />
					</SpecimenPane>
				)}
			</Specimen>
		</Section>
	);
}
