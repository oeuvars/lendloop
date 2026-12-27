import { classNames } from "@/components/ui/class-names";
import { CUTOUT_LAYOUT, PAGE_LAYOUT, RENDERS, TOOL_SHADOW } from "./constants";
import { Ground } from "./ground";
import { RenderImage } from "./render-image";
import { ScrollReveal } from "./scroll-reveal";
import { ToolColumns } from "./tool-columns";

/**
 * Every listed tool by category, beside the torch and the sander. From tablet width they stack in
 * the left column, and on a phone they stand side by side on one line above the heading.
 */
export function FreeToday() {
	return (
		<section
			aria-labelledby="free-today-title"
			className={classNames(PAGE_LAYOUT.GRID, PAGE_LAYOUT.FIRST_SECTION_GAP, "relative isolate")}
		>
			<Ground light="rays" />
			<div
				className={classNames(
					CUTOUT_LAYOUT.FREE_TOOLS,
					"col-span-4 grid grid-cols-[5fr_6fr] items-end gap-x-6 md:grid-cols-1 md:content-start md:gap-y-20",
				)}
			>
				<ScrollReveal>
					<RenderImage
						render={RENDERS.TORCH}
						sizes="(min-width: 768px) 32vw, 45vw"
						loading="lazy"
						className={classNames(CUTOUT_LAYOUT.BLEED, TOOL_SHADOW.CAST)}
					/>
				</ScrollReveal>
				<ScrollReveal delayMs={100}>
					<RenderImage
						render={RENDERS.SANDER}
						sizes="(min-width: 768px) 32vw, 55vw"
						loading="lazy"
						className={classNames(CUTOUT_LAYOUT.BLEED, TOOL_SHADOW.CAST)}
					/>
				</ScrollReveal>
			</div>

			<ScrollReveal delayMs={60} className="col-span-4 mt-12 md:col-span-7 md:col-start-6 md:mt-0">
				<h2 id="free-today-title" className="text-display-2">
					Free to borrow <br />
					today
				</h2>
				<ToolColumns />
			</ScrollReveal>
		</section>
	);
}
