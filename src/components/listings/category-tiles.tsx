import Link from "next/link";
import { classNames } from "@/components/ui/class-names";
import { RenderPicture } from "@/components/ui/tool/render-picture";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { toolRenders } from "@/lib/renders";
import { paths } from "@/lib/routes";
import { TOOL } from "../../../shared/constants";
import { CATEGORY_TILES } from "./constants";

/** The categories, each a way into the form for a new listing of that kind. */
export function CategoryTiles({ className }: { className?: string }) {
	return (
		<div data-slot="category-tiles" className={classNames("@container max-w-240", className)}>
			<ul className="grid grid-cols-2 gap-3 @min-[32rem]:grid-cols-4">
				{TOOL.CATEGORIES.map((category) => (
					<li key={category} className="min-w-0">
						<Link
							href={paths.newListing({ category })}
							aria-label={`List a tool in ${CATEGORY_DISPLAY.NAMES[category]}`}
							className="group flex h-39.5 flex-col justify-between gap-2 rounded-panel bg-surface p-3.5"
						>
							<RenderPicture
								render={toolRenders.ofCategory(category)}
								sizes={CATEGORY_TILES.PICTURE_SIZES}
								className="h-23 w-full object-contain select-none"
							/>
							<span className="wrap-anywhere text-body font-title underline-offset-4 group-hover:underline">
								{CATEGORY_DISPLAY.NAMES[category]}
							</span>
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
