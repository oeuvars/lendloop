import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { REGISTRATION_MARK } from "./constants";

/** A plus that marks a corner. Position it with `className`. */
export function RegistrationMark({ className, ...props }: ComponentProps<"svg">) {
	return (
		<svg
			data-slot="registration-mark"
			viewBox={`0 0 ${REGISTRATION_MARK.SIZE} ${REGISTRATION_MARK.SIZE}`}
			width={REGISTRATION_MARK.SIZE}
			height={REGISTRATION_MARK.SIZE}
			fill="none"
			stroke="currentColor"
			strokeWidth={REGISTRATION_MARK.STROKE_WIDTH}
			shapeRendering="crispEdges"
			aria-hidden="true"
			focusable="false"
			className={classNames("pointer-events-none shrink-0", className)}
			{...props}
		>
			<path d={REGISTRATION_MARK.PATH} />
		</svg>
	);
}

/** Puts a registration mark at each corner of a figure or section. */
export function RegistrationFrame({ className, children, ...props }: ComponentProps<"div">) {
	return (
		<div data-slot="registration-frame" className={classNames("relative p-6", className)} {...props}>
			<RegistrationMark className="absolute top-0 left-0" />
			<RegistrationMark className="absolute top-0 right-0" />
			<RegistrationMark className="absolute bottom-0 left-0" />
			<RegistrationMark className="absolute right-0 bottom-0" />
			{children}
		</div>
	);
}
