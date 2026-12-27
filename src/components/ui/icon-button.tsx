import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { ICON_BUTTON } from "./constants";
import { CheckGlyph, ChevronLeftGlyph, ChevronRightGlyph, CloseGlyph } from "./glyphs";

/**
 * A round button that shows a drawing and no words, for where a label does not fit. `label` is its
 * accessible name. `approve` is filled and the others are outlined, unless `variant` says otherwise.
 */
export function IconButton({
	label,
	icon,
	variant,
	type = "button",
	className,
	...props
}: Omit<ComponentProps<"button">, "children" | "aria-label"> & {
	label: string;
	icon: "approve" | "decline" | "back" | "forward";
	variant?: "primary" | "secondary";
}) {
	const Glyph = {
		approve: CheckGlyph,
		decline: CloseGlyph,
		back: ChevronLeftGlyph,
		forward: ChevronRightGlyph,
	}[icon];
	const isFilled = (variant ?? (icon === "approve" ? "primary" : "secondary")) === "primary";

	return (
		<button
			data-slot="icon-button"
			type={type}
			aria-label={label}
			className={classNames(
				// 32px to look at, 44px to touch.
				"relative inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-panel border transition-[scale,opacity,background-color,border-color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:opacity-85 focus-visible:outline-offset-2 motion-safe:not-disabled:not-aria-disabled:active:scale-[0.96] disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-[opacity,background-color,border-color] motion-reduce:active:opacity-70 pointer-coarse:after:absolute pointer-coarse:after:-inset-[7px]",
				isFilled
					? "border-button bg-button text-on-button hover:border-button-hover hover:bg-button-hover hover:opacity-100"
					: "border-current text-ink",
				className,
			)}
			{...props}
		>
			<Glyph className="size-3.5" strokeWidth={ICON_BUTTON.STROKE_WIDTH} />
		</button>
	);
}
