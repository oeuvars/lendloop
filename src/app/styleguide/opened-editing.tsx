import { Button } from "@/components/ui/button";
import { ActionBar } from "@/components/ui/detail/action-bar";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { DetailSetting } from "@/components/ui/detail/detail-setting";
import { EmptyPicture } from "@/components/ui/detail/empty-picture";
import { ToolEntries, ToolEntry } from "@/components/ui/detail/tool-entries";
import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { TextField } from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { Textarea } from "@/components/ui/textarea";
import { LISTING_LIMITS } from "../../../shared/constants";
import { SAMPLE_TOOLS } from "./constants";

/** A tool that is not listed yet, and the bar that sends it. */
export function NewListing() {
	return (
		<>
			<DetailHeader
				title="List a tool"
				size="medium"
				specifications={["Neighbors see it as soon as you list it"]}
			/>
			<EmptyPicture />
			<div className="flex max-w-85 flex-col gap-5">
				<Field label="Tool name" hint="What a neighbor would search for.">
					<TextField maxLength={LISTING_LIMITS.NAME_MAX_LENGTH} />
				</Field>
				<Field label="Description" hint="What to know before borrowing." isOptional>
					<Textarea maxLength={LISTING_LIMITS.DESCRIPTION_MAX_LENGTH} />
				</Field>
			</div>
			<ActionBar>
				<Button type="button">List tool</Button>
				<p className="text-small">You can change it later.</p>
			</ActionBar>
		</>
	);
}

/** A person who lends, the one thing an admin sets about them, and what they list. */
export function LenderSetting() {
	const [, sander, socketSet] = SAMPLE_TOOLS.PICTURED;
	const [ladder] = SAMPLE_TOOLS.DRAWN;

	return (
		<>
			<DetailHeader title="Ravi M.">
				<TextLink href="mailto:ravi.m@example.com">ravi.m@example.com</TextLink>
			</DetailHeader>
			<DetailSetting title="Trusted Lender" note="Neighbors see these words beside every tool Ravi M. lists.">
				<Switch aria-label="Trusted Lender, Ravi M." defaultChecked />
			</DetailSetting>
			<DetailSection title="Listed tools">
				{/* Close under the title of the section. */}
				<ToolEntries className="-mt-2 pane-wide:-mt-4">
					<ToolEntry tool={sander} facts="Power tools, good" availability="On loan" />
					<ToolEntry tool={socketSet} facts="Hand tools, new" availability="Available" />
					<ToolEntry tool={ladder} facts="Other, fair" availability="Available" />
				</ToolEntries>
			</DetailSection>
		</>
	);
}
