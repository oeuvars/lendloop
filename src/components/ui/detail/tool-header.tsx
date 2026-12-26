"use client";

import type { ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { PhotoPicture } from "../tool/photo-picture";
import { RenderPicture } from "../tool/render-picture";
import { useToolPicture } from "../tool/use-tool-picture";
import { PHOTO_TEXT, PICTURE, PICTURE_PLACES } from "./constants";
import { DetailHeader } from "./detail-header";
import { PhotoBesideForm } from "./photo-beside-form";
import { PhotoPlacement } from "./photo-placement";
import { PicturePlacement } from "./picture-placement";
import { Specifications } from "./specifications";

/**
 * The header of an opened tool, with its picture when it has one: the lender's photo, or else the render of
 * its name. `picture="beside-form"` is for a page whose form follows the header: the picture stands beside
 * the form in a wide pane and not at all in a narrow one. Under a render that hangs beside the name in a
 * narrow pane, the description takes the whole width. A photo stands under the text there, and a pane of
 * 69rem or more draws it larger. The description keeps its line breaks, which a lender types in a
 * `Textarea`.
 */
export function ToolHeader({
	tool,
	specifications,
	description,
	picture = "in-header",
	className,
}: {
	tool: Pick<ToolSummary, "name" | "photo">;
	specifications?: readonly string[];
	description?: string;
	picture?: "in-header" | "beside-form";
	className?: string;
}) {
	const { picture: chosen, reportFailure } = useToolPicture(tool);
	const isBesideForm = picture === "beside-form";
	const spaceBeforeForm = isBesideForm && "pb-8 pane-wide:pb-12";

	if (!chosen) {
		return (
			<DetailHeader title={tool.name} className={classNames(spaceBeforeForm, className)}>
				{(specifications || description) && (
					<div className="pane-wide:grid pane-wide:grid-cols-[minmax(0,3fr)_minmax(0,4fr)]">
						{specifications && <Specifications items={specifications} />}
						{description && (
							// Starts under the fourth of seven days, inset like their numbers.
							<p className="wrap-break-word whitespace-pre-line not-first:mt-3 pane-wide:col-start-2 pane-wide:pl-2 pane-wide:not-first:mt-0 pane-narrow:-mr-2.5">
								{description}
							</p>
						)}
					</div>
				)}
			</DetailHeader>
		);
	}

	if (isBesideForm) {
		return (
			<DetailHeader
				title={tool.name}
				size="medium"
				specifications={specifications}
				className={classNames("relative", spaceBeforeForm, className)}
				picture={
					chosen.kind === "photo" ? (
						<PhotoBesideForm
							photo={chosen.photo}
							name={tool.name}
							onError={() => reportFailure(chosen.photo.large)}
						/>
					) : (
						<RenderPicture
							render={chosen.render}
							sizes={PICTURE.SIZES}
							// A narrow pane hides it, and then there is nothing to download.
							loading="lazy"
							style={new PicturePlacement(chosen.render).besideForm(PICTURE_PLACES[chosen.render.id].besideForm)}
							className="pointer-events-none absolute top-(--picture-top) left-(--picture-left) h-auto w-(--picture-width) max-w-none select-none pane-narrow:hidden"
						/>
					)
				}
			>
				{description && (
					// In a wide pane it is no wider than the form under it, which keeps it clear of the picture.
					<p className="wrap-break-word whitespace-pre-line pane-wide:max-w-85 pane-narrow:-mr-2.5">{description}</p>
				)}
			</DetailHeader>
		);
	}

	const { style, isInFlow } =
		chosen.kind === "photo"
			? { style: new PhotoPlacement(chosen.photo).inHeader(), isInFlow: true }
			: new PicturePlacement(chosen.render).inHeader(PICTURE_PLACES[chosen.render.id]);

	return (
		<DetailHeader
			title={tool.name}
			size="medium"
			specifications={specifications}
			hasStackedSpecifications={!isInFlow}
			style={style}
			className={classNames(
				// These two belong together. The first narrows the title's line, and the second tells its size how
				// narrow, or a long word would be sized for the whole line and break.
				"**:data-[slot=heading]:max-w-80 **:data-[slot=heading]:[--display-limit:max(2rem,min(100cqi,20rem)/var(--longest-word))]",
				"pane-wide:pb-10",
				// A roomy pane draws a photo larger, over a higher header. The two ranges of a photo do not meet,
				// so neither class has to win over the other.
				chosen.kind === "photo"
					? "pane-wide:@max-[69rem]/pane:min-h-66.5 @min-[69rem]/pane:min-h-(--picture-roomy-header-height)"
					: "pane-wide:min-h-66.5",
				!isInFlow && "min-h-73.5",
				className,
			)}
			picture={
				chosen.kind === "photo" ? (
					<PhotoPicture
						photo={chosen.photo}
						size="large"
						alt={PHOTO_TEXT.ALTERNATIVE.replace("{name}", tool.name)}
						onError={() => reportFailure(chosen.photo.large)}
						className="pointer-events-none absolute top-(--picture-top) right-(--picture-right) h-auto w-(--picture-width) max-w-none pane-narrow:static pane-narrow:mt-6 pane-narrow:w-(--picture-narrow-width) @min-[69rem]/pane:w-(--picture-roomy-width)"
					/>
				) : (
					<RenderPicture
						render={chosen.render}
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
				)
			}
		>
			{description && (
				// In a wide pane it stands beside the picture, so it is narrow enough to stay clear of it. In a narrow
				// one it takes 10px of the right padding, so that a line of a phone holds fifty letters.
				<p className="wrap-break-word whitespace-pre-line pane-wide:max-w-72 pane-wide:text-small pane-narrow:-mr-2.5">
					{description}
				</p>
			)}
		</DetailHeader>
	);
}
