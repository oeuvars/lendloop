import { EMPTY_PICTURE } from "./constants";
import { PicturePlacement } from "./picture-placement";

/**
 * A dashed circle beside the form of a tool that is not listed yet, where its picture would stand. A
 * narrow pane has no room for it.
 */
export function EmptyPicture() {
	const size = EMPTY_PICTURE.SIZE;
	const placement = new PicturePlacement({ width: size, height: size });

	return (
		<svg
			data-slot="empty-picture"
			viewBox={`0 0 ${size} ${size}`}
			aria-hidden="true"
			focusable="false"
			style={placement.besideForm(EMPTY_PICTURE.SPOT)}
			className="pointer-events-none absolute top-(--picture-top) left-(--picture-left) h-auto w-(--picture-width) text-ink-muted pane-narrow:hidden"
		>
			<circle
				cx={size / 2}
				cy={size / 2}
				r={size / 2 - 1}
				fill="none"
				stroke="currentColor"
				strokeDasharray="5 6"
				// The line and its dashes keep their measure when the circle is drawn smaller.
				vectorEffect="non-scaling-stroke"
			/>
		</svg>
	);
}
