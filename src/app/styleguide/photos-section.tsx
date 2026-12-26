import { classNames } from "@/components/ui/class-names";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { PhotoBesideForm } from "@/components/ui/detail/photo-beside-form";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { Field } from "@/components/ui/field";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import { ToolPicture } from "@/components/ui/tool/tool-picture";
import { LISTING_LIMITS } from "../../../shared/constants";
import { SAMPLE_PHOTO_TOOLS, SAMPLE_PHOTOS, SECTIONS } from "./constants";
import { PhotoFieldSpecimen } from "./photo-field-specimen";
import { Section, Specimen } from "./specimen";
import { SpecimenPane } from "./specimen-pane";

function BehindHeader({ paneWidth }: { paneWidth: 1120 | 824 | 480 | "phone" }) {
	return (
		<div className="flex flex-col gap-6">
			{SAMPLE_PHOTO_TOOLS.EVERY_SHAPE.map((tool) => (
				<div
					key={tool.name}
					className={classNames(
						paneWidth === 1120 && "max-w-280",
						paneWidth === 824 && "max-w-206",
						paneWidth === 480 && "max-w-120",
					)}
				>
					<SpecimenPane isNarrow={paneWidth === "phone"}>
						<ToolHeader
							tool={tool}
							specifications={["Garden", "Condition good", "Lent 9 times"]}
							description={"Comes with everything that was in the box.\nBring it back clean, please."}
						/>
						<DetailSection title="Two neighbors want this tool on the same three days." />
					</SpecimenPane>
				</div>
			))}
		</div>
	);
}

function Fields({ name }: { name: string }) {
	return (
		<div className="relative flex max-w-85 flex-col gap-5">
			<Field label="Tool name">
				<TextField defaultValue={name} maxLength={LISTING_LIMITS.NAME_MAX_LENGTH} />
			</Field>
			<Field label="Description" isOptional>
				<Textarea maxLength={LISTING_LIMITS.DESCRIPTION_MAX_LENGTH} />
			</Field>
		</div>
	);
}

/** A lender's photo in every place it is shown, and the field that takes it. */
export function PhotosSection() {
	return (
		<Section section={SECTIONS.PHOTOS}>
			<Specimen title="A photo behind the header, 1120px wide" isStacked>
				{() => <BehindHeader paneWidth={1120} />}
			</Specimen>
			<Specimen title="A photo behind the header, 824px wide" isStacked>
				{() => <BehindHeader paneWidth={824} />}
			</Specimen>
			<Specimen title="A photo behind the header, 480px wide">{() => <BehindHeader paneWidth={480} />}</Specimen>
			<Specimen title="A photo under the text, on a phone">{() => <BehindHeader paneWidth="phone" />}</Specimen>
			<Specimen title="A photo beside a form, 824px wide" isStacked>
				{() => (
					<div className="flex flex-col gap-6">
						{SAMPLE_PHOTO_TOOLS.EVERY_SHAPE.map((tool) => (
							<div key={tool.name} className="max-w-206">
								<SpecimenPane>
									{/* The photo reaches further down than these two fields do. */}
									<div className="min-h-190">
										<ToolHeader
											tool={tool}
											picture="beside-form"
											specifications={["Garden", "Condition good"]}
										/>
										<Fields name={tool.name} />
									</div>
								</SpecimenPane>
							</div>
						))}
					</div>
				)}
			</Specimen>
			<Specimen title="A chosen photo beside the form of a new listing" isStacked>
				{() => (
					<div className="max-w-206">
						<SpecimenPane>
							<div className="min-h-150">
								<DetailHeader
									title="List a tool"
									size="medium"
									className="relative pb-8 pane-wide:pb-12"
									picture={<PhotoBesideForm photo={SAMPLE_PHOTOS.SQUARE} name="the new tool" />}
								>
									<p className="text-small text-ink-muted">Neighbors see it as soon as you list it.</p>
								</DetailHeader>
								<Fields name="" />
							</div>
						</SpecimenPane>
					</div>
				)}
			</Specimen>
			<Specimen title="Photos in discs, on a list's ground and in their box">
				{() => (
					<div className="flex flex-col gap-4">
						<SpecimenPane kind="list">
							<ul className="flex gap-4 p-4">
								{SAMPLE_PHOTO_TOOLS.EVERY_SHAPE.map((tool) => (
									<li key={tool.name}>
										<ToolDisc tool={tool} />
									</li>
								))}
							</ul>
						</SpecimenPane>
						<ul className="flex flex-wrap gap-4">
							{SAMPLE_PHOTO_TOOLS.EVERY_SHAPE.map((tool) => (
								<li key={tool.name} className="flex items-center gap-4">
									<ToolDisc tool={tool} />
									<ToolPicture tool={tool} />
								</li>
							))}
						</ul>
					</div>
				)}
			</Specimen>
			<Specimen title="The field: empty, reading, chosen, saved, sending, not sent, refused">
				{() => <PhotoFieldSpecimen />}
			</Specimen>
		</Section>
	);
}
