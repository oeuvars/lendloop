import { PersonDisc } from "@/components/ui/person-disc";
import { CategoryGlyph } from "@/components/ui/tool/category-glyph";
import { DraftDisc, ToolDisc } from "@/components/ui/tool/tool-disc";
import { ToolPicture } from "@/components/ui/tool/tool-picture";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { TOOL } from "../../../shared/constants";
import { SAMPLE_PHOTOS, SAMPLE_TOOLS, SECTIONS } from "./constants";
import { Section, Specimen } from "./specimen";

/** What stands for a tool and for a person. */
export function ToolsSection() {
	const tools = [...SAMPLE_TOOLS.PICTURED, ...SAMPLE_TOOLS.DRAWN];
	// A name takes 8px of the gap on each side, so the longest fit and the rows stay as they are.
	const captionClasses = "-mx-2 flex w-28 flex-col items-center gap-2 text-center text-data-small";

	return (
		<Section section={SECTIONS.TOOLS}>
			<Specimen title="Category drawings">
				{() => (
					<ul className="flex flex-wrap gap-4">
						{TOOL.CATEGORIES.map((category) => (
							<li key={category} className={captionClasses}>
								<CategoryGlyph category={category} />
								{CATEGORY_DISPLAY.NAMES[category]}
							</li>
						))}
					</ul>
				)}
			</Specimen>
			<Specimen title="Tool discs, pictured, drawn and not listed yet">
				{() => (
					<ul className="flex flex-wrap gap-4">
						{tools.map((tool) => (
							<li key={tool.name} className={captionClasses}>
								<ToolDisc tool={tool} />
								{tool.name}
							</li>
						))}
						<li className={captionClasses}>
							<DraftDisc />
							Not listed yet
						</li>
						<li className={captionClasses}>
							<DraftDisc photo={SAMPLE_PHOTOS.SQUARE} />
							Not listed, photo chosen
						</li>
					</ul>
				)}
			</Specimen>
			<Specimen title="Tool pictures in their box">
				{() => (
					<ul className="flex flex-wrap gap-4">
						{tools.slice(0, 6).map((tool) => (
							<li key={tool.name} className="flex flex-col items-center gap-2 text-data-small">
								<ToolPicture tool={tool} />
								{tool.name}
							</li>
						))}
					</ul>
				)}
			</Specimen>
			<Specimen title="Person discs, small and medium">
				{() => (
					<div className="flex flex-wrap items-center gap-6">
						<span className="flex items-center gap-3 text-small">
							<PersonDisc person={{ firstName: "Ravi" }} size="small" />
							Ravi M.
						</span>
						<span className="flex items-center gap-3">
							<PersonDisc person={{ firstName: "Meera" }} />
							Meera S.
						</span>
					</div>
				)}
			</Specimen>
		</Section>
	);
}
