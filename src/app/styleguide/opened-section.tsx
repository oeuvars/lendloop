import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { APP_ROUTES } from "@/lib/routes/constants";
import { SAMPLE_TOOLS, SECTIONS } from "./constants";
import { LinkGuard } from "./link-guard";
import { ListingForm } from "./listing-form";
import { LenderSetting, NewListing } from "./opened-editing";
import { PicturedTool, PlainTool } from "./opened-tool";
import { Section, Specimen } from "./specimen";
import { SpecimenPane } from "./specimen-pane";
import type { SpecimenTheme } from "./types";

/** The header that leaves room for a picture beside the form that follows it. */
function ToolBesideForm({ theme }: { theme: SpecimenTheme }) {
	return (
		<>
			<ToolHeader
				tool={SAMPLE_TOOLS.PICTURED[0]}
				picture="beside-form"
				specifications={["Power tools", "Condition good"]}
				description="18 V, two batteries and a charger."
			/>
			{/* A form beside a picture is 340px wide. */}
			<div className="max-w-85">
				<ListingForm toasterId={theme} />
			</div>
		</>
	);
}

/** High enough for the loop to stand on the foot of the pane under the words. */
function NothingToOpen({ loop }: { loop: "medium" | "large" }) {
	return (
		<div className="flex min-h-150 flex-col">
			<EmptyPane loop={loop}>
				<DetailHeader title="Tool not found">
					<p>It may have been removed, or the link may be wrong.</p>
					<ButtonRow className="mt-6">
						<Button asChild>
							<Link href={APP_ROUTES.TOOLS}>See all tools</Link>
						</Button>
					</ButtonRow>
				</DetailHeader>
			</EmptyPane>
		</div>
	);
}

/** The pieces of the opened pane, each wide and narrow. */
export function OpenedSection() {
	return (
		<Section section={SECTIONS.OPENED}>
			<Specimen title="A tool with a picture, wide" isStacked>
				{() => (
					<SpecimenPane>
						<PicturedTool />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A tool with a picture, narrow">
				{() => (
					<SpecimenPane isNarrow>
						<PicturedTool />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A tool without a picture, wide" isStacked>
				{() => (
					<SpecimenPane>
						<PlainTool />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A tool without a picture, narrow">
				{() => (
					<SpecimenPane isNarrow>
						<PlainTool />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A picture beside a form, wide" isStacked>
				{(theme) => (
					<SpecimenPane>
						<ToolBesideForm theme={theme} />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A form in a narrow pane, without the picture">
				{(theme) => (
					<SpecimenPane isNarrow>
						<ToolBesideForm theme={theme} />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A new listing with its action bar, wide" isStacked>
				{() => (
					<SpecimenPane>
						<NewListing />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A new listing with its action bar, narrow">
				{() => (
					<SpecimenPane isNarrow>
						<NewListing />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A setting of a lender, wide" isStacked>
				{() => (
					<SpecimenPane>
						<LenderSetting />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="A setting of a lender, narrow">
				{() => (
					<SpecimenPane isNarrow>
						<LenderSetting />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Nothing to open, large loop" isStacked>
				{() => (
					<LinkGuard>
						<SpecimenPane>
							<NothingToOpen loop="large" />
						</SpecimenPane>
					</LinkGuard>
				)}
			</Specimen>
			<Specimen title="Nothing to open, narrow">
				{() => (
					<LinkGuard>
						<SpecimenPane isNarrow>
							<NothingToOpen loop="medium" />
						</SpecimenPane>
					</LinkGuard>
				)}
			</Specimen>
			<Specimen title="Loading, wide" isStacked>
				{() => (
					<SpecimenPane>
						<DetailSkeleton />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Loading, narrow">
				{() => (
					<SpecimenPane isNarrow>
						<DetailSkeleton />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Loading a form, wide" isStacked>
				{() => (
					<SpecimenPane>
						<DetailSkeleton shape="form" />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Loading a form, narrow">
				{() => (
					<SpecimenPane isNarrow>
						<DetailSkeleton shape="form" />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Loading a setting, wide" isStacked>
				{() => (
					<SpecimenPane>
						<DetailSkeleton shape="setting" />
					</SpecimenPane>
				)}
			</Specimen>
			<Specimen title="Loading a setting, narrow">
				{() => (
					<SpecimenPane isNarrow>
						<DetailSkeleton shape="setting" />
					</SpecimenPane>
				)}
			</Specimen>
		</Section>
	);
}
