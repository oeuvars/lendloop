import type { ComponentProps } from "react";
import { classNames } from "../class-names";

/** A quiet sentence about what the buttons above it will do, or what happens next. */
export function DetailNote({ className, ...props }: ComponentProps<"p">) {
	return (
		<p
			data-slot="detail-note"
			className={classNames("relative mt-6 max-w-130 text-small text-ink-muted", className)}
			{...props}
		/>
	);
}
