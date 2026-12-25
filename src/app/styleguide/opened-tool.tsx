import { Button } from "@/components/ui/button";
import { DayStrip } from "@/components/ui/day-strip/day-strip";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { DetailNote } from "@/components/ui/detail/detail-note";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { Fact, FactList } from "@/components/ui/fact-list";
import { IconButton } from "@/components/ui/icon-button";
import { TextLink } from "@/components/ui/text-link";
import { SAMPLE_CLOCK, SAMPLE_STRIPS, SAMPLE_TOOLS } from "./constants";

/** An opened tool that has a picture, with a late loan under it. */
export function PicturedTool() {
	const { label, bars, notes } = SAMPLE_STRIPS.LATE;

	return (
		<>
			<ToolHeader
				tool={SAMPLE_TOOLS.PICTURED[1]}
				specifications={["Power tools", "Condition good", "Lent 9 times"]}
			/>
			<DetailSection
				title="Daniel is 3 days late."
				note="It was due back on Friday 8 January."
				action={
					<div className="flex gap-2">
						<IconButton label="Earlier week" icon="back" />
						<IconButton label="Later week" icon="forward" />
					</div>
				}
			>
				<DayStrip label={label} today={SAMPLE_CLOCK.TODAY} bars={bars} notes={notes} />
			</DetailSection>
			<DetailColumns>
				<DetailColumn title="Daniel O.">
					<FactList>
						<Fact term="Email">
							<TextLink href="mailto:daniel.o@example.com">daniel.o@example.com</TextLink>
						</Fact>
						<Fact term="Dates">2 to 8 January</Fact>
						<Fact term="Late" isLate>
							3 days
						</Fact>
					</FactList>
					<ButtonRow>
						<Button type="button">Mark returned</Button>
						<Button type="button" variant="secondary">
							Email Daniel
						</Button>
					</ButtonRow>
				</DetailColumn>
				<DetailColumn title="Messages">
					<FactList>
						<Fact term="Today">Reminder sent</Fact>
						<Fact term="2 days ago">Reminder sent</Fact>
						<Fact term="12 days ago">Approval notice sent</Fact>
					</FactList>
				</DetailColumn>
			</DetailColumns>
			<DetailNote>Marking it returned stops the reminders, and Daniel gets an email.</DetailNote>
		</>
	);
}

/** An opened tool without a picture, so its name has the pane to itself. */
export function PlainTool() {
	return (
		<>
			<ToolHeader
				tool={SAMPLE_TOOLS.DRAWN[0]}
				specifications={["Other", "Condition fair", "From Tom H."]}
				description={
					"Aluminium, two sections, reaches 5.8 m.\nThe rubber feet are new.\n" +
					"Stand it on level ground.\nIt takes two people to carry.\n" +
					"Please bring it back dry.\nBring a car with a roof rack."
				}
			/>
			<DetailColumns>
				<DetailColumn title="Tom H.">
					<FactList>
						<Fact term="Dates">14 to 16 January</Fact>
						<Fact term="Length">3 days</Fact>
					</FactList>
				</DetailColumn>
				<DetailColumn title="Messages">
					<p>Nothing has been sent about this tool.</p>
				</DetailColumn>
			</DetailColumns>
		</>
	);
}
