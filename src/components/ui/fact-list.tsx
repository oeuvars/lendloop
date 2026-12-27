import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";

/** Terms and their values, one `Fact` each, under the title of what they describe. */
export function FactList({ className, ...props }: ComponentProps<"dl">) {
	return <dl data-slot="fact-list" className={classNames("mt-3", className)} {...props} />;
}

/**
 * A term and its value. `isLate` colors the value as a warning, so the value has to say what is late in
 * words too.
 */
export function Fact({
	term,
	isLate = false,
	className,
	children,
	...props
}: ComponentProps<"div"> & { term: ReactNode; isLate?: boolean }) {
	return (
		<div
			data-slot="fact"
			className={classNames(
				// The narrowest phones give the value 8px of the term's column.
				"grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline py-1.5 text-body max-[22.5rem]:grid-cols-[6rem_minmax(0,1fr)]",
				className,
			)}
			{...props}
		>
			<dt className="wrap-break-word text-small text-ink-muted">{term}</dt>
			{/* An email address has no space to break at. */}
			<dd className={classNames("wrap-anywhere text-ink", isLate && "text-signal")}>{children}</dd>
		</div>
	);
}
