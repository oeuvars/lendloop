import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { GLYPH } from "./constants";

function Glyph({ className, ...props }: ComponentProps<"svg">) {
	return (
		<svg
			data-slot="glyph"
			viewBox={`0 0 ${GLYPH.GRID} ${GLYPH.GRID}`}
			width={GLYPH.GRID}
			height={GLYPH.GRID}
			fill="none"
			stroke="currentColor"
			strokeWidth={GLYPH.STROKE_WIDTH}
			strokeLinecap="square"
			aria-hidden="true"
			focusable="false"
			className={classNames("shrink-0", className)}
			{...props}
		/>
	);
}

export function ArrowUpRightGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph {...props}>
			<path d={GLYPH.ARROW_UP_RIGHT} />
		</Glyph>
	);
}

export function ChevronDownGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph {...props}>
			<path d={GLYPH.CHEVRON_DOWN} />
		</Glyph>
	);
}

export function ChevronLeftGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph {...props}>
			<path d={GLYPH.CHEVRON_LEFT} />
		</Glyph>
	);
}

export function ChevronRightGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph {...props}>
			<path d={GLYPH.CHEVRON_RIGHT} />
		</Glyph>
	);
}

export function CheckGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph {...props}>
			<path d={GLYPH.CHECK} />
		</Glyph>
	);
}

export function CloseGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph {...props}>
			<path d={GLYPH.CLOSE} />
		</Glyph>
	);
}

export function MenuGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph {...props}>
			<path d={GLYPH.MENU} />
		</Glyph>
	);
}

/** The solid wedge that marks the current row. */
export function PointerGlyph(props: ComponentProps<"svg">) {
	return (
		<Glyph fill="currentColor" stroke="none" {...props}>
			<path d={GLYPH.POINTER} />
		</Glyph>
	);
}
