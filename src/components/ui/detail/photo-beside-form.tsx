import type { ComponentProps } from "react";
import type { ToolPhoto } from "../../../../shared/types";
import { classNames } from "../class-names";
import { PhotoPicture } from "../tool/photo-picture";
import { PHOTO_TEXT } from "./constants";
import { PhotoPlacement } from "./photo-placement";

/**
 * A photo beside the form that follows a header. It hangs under the foot of that header, so its top is
 * level with the form's first label however many lines the title takes. The header needs `relative`, and
 * the form starts right after it. A narrow pane has no room, and the form's own field shows the picture
 * there.
 */
export function PhotoBesideForm({
	photo,
	name,
	className,
	...props
}: Omit<ComponentProps<typeof PhotoPicture>, "photo" | "size" | "alt" | "style"> & {
	photo: ToolPhoto;
	/** The tool's, for the text a screen reader gets. */
	name: string;
}) {
	return (
		<PhotoPicture
			photo={photo}
			size="large"
			alt={PHOTO_TEXT.ALTERNATIVE.replace("{name}", name)}
			// A narrow pane hides it, and then there is nothing to download.
			loading="lazy"
			style={new PhotoPlacement(photo).besideForm()}
			className={classNames(
				"pointer-events-none absolute top-full right-(--picture-right) h-auto w-(--picture-width) max-w-none pane-narrow:hidden",
				className,
			)}
			{...props}
		/>
	);
}
