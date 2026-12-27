import Link from "next/link";
import { classNames } from "@/components/ui/class-names";
import { RenderPicture } from "@/components/ui/tool/render-picture";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { toolRenders } from "@/lib/renders";
import { paths } from "@/lib/routes";
import { TOOL } from "../../../shared/constants";
import { CATEGORY_TILES } from "./constants";

/** The categories, each a way into the form for a new listing of that kind. */
export function CategoryTiles({
	size = "compact",
	className,
}: {
	/** Large cards stand on the empty My listings and Incoming pages and show examples of each kind. */
	size?: "compact" | "large";
	className?: string;
}) {
	const isLarge = size === "large";

	return (
		<div
			data-slot="category-tiles"
			className={classNames("@container", isLarge ? "w-full" : "max-w-240", className)}
		>
			<ul
				className={classNames(
					"grid grid-cols-2",
					isLarge ? "gap-3 @min-[42rem]:grid-cols-3 @min-[56rem]:grid-cols-4 @min-[40rem]:gap-4" : "gap-3 @min-[32rem]:grid-cols-4",
				)}
			>
				{TOOL.CATEGORIES.map((category) => (
					<li key={category} className="min-w-0">
						<Link
							href={paths.newListing({ category })}
							aria-label={`List a tool in ${CATEGORY_DISPLAY.NAMES[category]}`}
							className={classNames(
								"group flex flex-col justify-between rounded-panel bg-surface transition-[border-color,scale] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.985] motion-reduce:transition-[border-color]",
								isLarge
									? "h-full min-h-56 gap-3 border border-transparent p-4 hover:border-volt focus-visible:border-volt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink @min-[40rem]:min-h-72 @min-[40rem]:p-5"
									: "h-39.5 gap-2 p-3.5",
							)}
						>
							<RenderPicture
								render={toolRenders.ofCategory(category)}
								sizes={isLarge ? CATEGORY_TILES.LARGE_PICTURE_SIZES : CATEGORY_TILES.PICTURE_SIZES}
								className={classNames(
									"w-full object-contain select-none motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--ease-ui) motion-safe:group-hover:-translate-y-0.5",
									isLarge ? "h-28 @min-[40rem]:h-44 @min-[96rem]:h-56" : "h-23",
								)}
							/>
							{isLarge ? (
								<span className="flex items-end justify-between gap-2">
									<span className="grid min-w-0 gap-1">
										<span className="wrap-anywhere text-heading font-title underline-offset-4 group-hover:underline">
											{CATEGORY_DISPLAY.NAMES[category]}
										</span>
										<span className="wrap-anywhere text-data-small text-ink-muted">
											{CATEGORY_TILES.EXAMPLES[category]}
										</span>
									</span>
									<span
										aria-hidden="true"
										className="shrink-0 rounded-panel bg-volt px-3 py-1 text-data-small text-on-volt opacity-0 transition-[opacity,translate] duration-150 ease-(--ease-ui) group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-lg:hidden motion-safe:translate-y-1 motion-reduce:transition-opacity"
									>
										List one
									</span>
								</span>
							) : (
								<span className="wrap-anywhere text-body font-title underline-offset-4 group-hover:underline">
									{CATEGORY_DISPLAY.NAMES[category]}
								</span>
							)}
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
