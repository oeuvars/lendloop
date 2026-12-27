import type { ComponentProps } from "react";
import { photos } from "@/lib/photos";
import { PHOTO } from "../../../../shared/constants";
import type { ToolPhoto } from "../../../../shared/types";
import { classNames } from "../class-names";

/**
 * A lender's photo of a tool, as a plate with a hairline drawn inside its edge. `size` picks the whole
 * picture or the square one. Its space has the color of the skeletons until it has loaded. It has no text
 * of its own unless `alt` gives it one. Next's image optimizer is left out on purpose, because its cache
 * would keep a picture that its lender took away.
 */
export function PhotoPicture({
	photo,
	size,
	className,
	...props
}: Omit<ComponentProps<"img">, "src" | "width" | "height"> & {
	photo: ToolPhoto;
	size: "large" | "small";
}) {
	const { width, height } =
		size === "large" ? photo : { width: PHOTO.SMALL_MAX_EDGE, height: PHOTO.SMALL_MAX_EDGE };

	return (
		// eslint-disable-next-line @next/next/no-img-element -- The photos service serves the two sizes it stores.
		<img
			data-slot="photo-picture"
			alt=""
			src={photos.sourceOf(photo)[size]}
			width={width}
			height={height}
			// A picture that takes the place of another must not leave a frame of ground between them.
			decoding="sync"
			className={classNames("bg-rule/55 outline-1 -outline-offset-1 outline-(--image-outline) select-none", className)}
			{...props}
		/>
	);
}
