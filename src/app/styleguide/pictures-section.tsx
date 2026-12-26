import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { Field } from "@/components/ui/field";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { LISTING_LIMITS } from "../../../shared/constants";
import { SAMPLE_TOOLS, SECTIONS } from "./constants";
import { Section, Specimen } from "./specimen";
import { SpecimenPane } from "./specimen-pane";

/** Five pictured tools one under the other, each in a pane of its own. */
function EveryPicture({
	paneWidth,
	children,
}: {
	/** In pixels, what a window of 1440px or of 1024px gives the opened thing, or a phone. */
	paneWidth: 824 | 480 | "phone";
	children: (tool: (typeof SAMPLE_TOOLS.PICTURED)[number]) => ReactNode;
}) {
	return (
		<div className="flex flex-col gap-6">
			{SAMPLE_TOOLS.PICTURED.map((tool) => (
				<div
					key={tool.name}
					className={classNames(paneWidth === 824 && "max-w-206", paneWidth === 480 && "max-w-120")}
				>
					<SpecimenPane isNarrow={paneWidth === "phone"}>{children(tool)}</SpecimenPane>
				</div>
			))}
		</div>
	);
}

/** The pictures of five tools in every place of the opened pane, to judge the places on one page. */
export function PicturesSection() {
	const behindHeader = (tool: (typeof SAMPLE_TOOLS.PICTURED)[number]) => (
		<>
			<ToolHeader
				tool={tool}
				specifications={[CATEGORY_DISPLAY.NAMES[tool.category], "Condition good", "Lent 9 times"]}
				description={"Comes with everything that was in the box.\nBring it back clean, please."}
			/>
			{/* Long enough to reach the picture, so it shows that the first title stays clear of it. */}
			<DetailSection title="Two neighbors want this tool on the same three days." />
		</>
	);

	return (
		<Section section={SECTIONS.PICTURES}>
			<Specimen title="Behind the header, in the pane of a 1440px window, 824px wide" isStacked>
				{() => <EveryPicture paneWidth={824}>{behindHeader}</EveryPicture>}
			</Specimen>
			<Specimen title="Behind the header, in the pane of a 1024px window, 480px wide">
				{() => <EveryPicture paneWidth={480}>{behindHeader}</EveryPicture>}
			</Specimen>
			<Specimen title="Behind the header, on a phone, 390px wide">
				{() => <EveryPicture paneWidth="phone">{behindHeader}</EveryPicture>}
			</Specimen>
			<Specimen title="Beside a form, in the pane of a 1440px window, 824px wide" isStacked>
				{() => (
					<EveryPicture paneWidth={824}>
						{(tool) => (
							// The picture reaches 700px down the pane, further than these two fields do.
							<div className="min-h-175">
								<ToolHeader
									tool={tool}
									picture="beside-form"
									specifications={[CATEGORY_DISPLAY.NAMES[tool.category], "Condition good"]}
									description="Comes with everything that was in the box. Bring it back clean, please."
								/>
								<div className="flex max-w-85 flex-col gap-5">
									<Field label="Tool name">
										<TextField
											defaultValue={tool.name}
											maxLength={LISTING_LIMITS.NAME_MAX_LENGTH}
										/>
									</Field>
									<Field label="Description">
										<Textarea maxLength={LISTING_LIMITS.DESCRIPTION_MAX_LENGTH} />
									</Field>
								</div>
							</div>
						)}
					</EveryPicture>
				)}
			</Specimen>
		</Section>
	);
}
