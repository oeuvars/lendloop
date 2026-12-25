import { toolRenders } from "@/lib/renders";
import { classNames } from "../class-names";
import { RenderPicture } from "../tool/render-picture";
import { PICTURE, PICTURE_PLACES } from "./constants";
import { DetailHeader } from "./detail-header";
import { PicturePlacement } from "./picture-placement";
import { Specifications } from "./specifications";

/**
 * The header of an opened tool, with its picture when it has one. `picture="beside-form"` is for a page
 * whose form follows the header: the picture stands beside the form in a wide pane and not at all in a
 * narrow one. Under a picture that hangs beside the name in a narrow pane, the description takes the
 * whole width. It keeps its line breaks, which a lender types in a `Textarea`.
 */
export function ToolHeader({
	tool,
	specifications,
	description,
	picture = "in-header",
	className,
}: {
	tool: { name: string };
	specifications?: readonly string[];
	description?: string;
	picture?: "in-header" | "beside-form";
	className?: string;
}) {
	const render = toolRenders.find(tool.name);
	const isBesideForm = picture === "beside-form";
	const spaceBeforeForm = isBesideForm && "pb-8 pane-wide:pb-12";

	if (!render) {
		return (
			<DetailHeader title={tool.name} className={classNames(spaceBeforeForm, className)}>
				{(specifications || description) && (
					<div className="pane-wide:grid pane-wide:grid-cols-[minmax(0,3fr)_minmax(0,4fr)]">
						{specifications && <Specifications items={specifications} />}
						{description && (
							// Starts under the fourth of seven days, inset like their numbers.
							<p className="wrap-break-word whitespace-pre-line not-first:mt-3 pane-wide:col-start-2 pane-wide:pl-2 pane-wide:not-first:mt-0">
								{description}
							</p>
						)}
					</div>
				)}
			</DetailHeader>
		);
	}

	const places = PICTURE_PLACES[render.id];
	const placement = new PicturePlacement(render);

	if (isBesideForm) {
		return (
			<DetailHeader
				title={tool.name}
				size="medium"
				specifications={specifications}
				className={classNames(spaceBeforeForm, className)}
				picture={
					<RenderPicture
						render={render}
						sizes={PICTURE.SIZES}
						// A narrow pane hides it, and then there is nothing to download.
						loading="lazy"
						style={placement.besideForm(places.besideForm)}
						className="pointer-events-none absolute top-(--picture-top) left-(--picture-left) h-auto w-(--picture-width) max-w-none select-none pane-narrow:hidden"
					/>
				}
			>
				{description && (
					// In a wide pane it is no wider than the form under it, which keeps it clear of the picture.
					<p className="wrap-break-word whitespace-pre-line pane-wide:max-w-85">{description}</p>
				)}
			</DetailHeader>
		);
	}

	const { style, isInFlow } = placement.inHeader(places);

	return (
		<DetailHeader
			title={tool.name}
			size="medium"
			specifications={specifications}
			hasStackedSpecifications={!isInFlow}
			style={style}
			className={classNames(
				"**:data-[slot=heading]:max-w-80 pane-wide:min-h-66.5 pane-wide:pb-10",
				!isInFlow && "min-h-73.5",
				className,
			)}
			picture={
				<RenderPicture
					render={render}
					sizes={PICTURE.SIZES}
					className={classNames(
						"pointer-events-none absolute h-auto max-w-none select-none",
						"pane-wide:top-(--picture-top) pane-wide:right-(--picture-right) pane-wide:w-(--picture-width)",
						"pane-wide:[clip-path:inset(var(--picture-cut)_0_0)]",
						isInFlow
							? // To 8px from both edges of the pane.
								"pane-narrow:static pane-narrow:-mx-4 pane-narrow:mt-6 pane-narrow:w-[calc(100%+2rem)]"
							: [
									"pane-narrow:top-(--picture-narrow-top) pane-narrow:right-(--picture-narrow-right)",
									"pane-narrow:w-(--picture-narrow-width) pane-narrow:[clip-path:inset(var(--picture-narrow-cut)_0_0)]",
								],
					)}
				/>
			}
		>
			{description && (
				// In a wide pane it stands beside the picture, so it is narrow enough to stay clear of it.
				<p className="wrap-break-word whitespace-pre-line pane-wide:max-w-72 pane-wide:text-small">
					{description}
				</p>
			)}
		</DetailHeader>
	);
}
