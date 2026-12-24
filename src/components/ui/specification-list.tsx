import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";
import type { SpecificationLayout } from "./types";

/** The 1px rule and data type around a list. Use `asChild` to frame a `ul`. */
export function SpecificationFrame({
	asChild = false,
	className,
	...props
}: ComponentProps<"div"> & { asChild?: boolean }) {
	const Component = asChild ? Slot.Root : "div";

	return (
		<Component
			data-slot="specification-frame"
			className={classNames("border-l border-ink/40 pl-4 text-data sm:pl-5", className)}
			{...props}
		/>
	);
}

/** A framed `dl`. `inline` sets value opposite term, `line` writes each fact as one line. */
export function SpecificationList({
	layout = "inline",
	className,
	...props
}: ComponentProps<"dl"> & { layout?: SpecificationLayout }) {
	return (
		<SpecificationFrame asChild className={classNames("group/specification", className)}>
			<dl data-slot="specification-list" data-layout={layout} {...props} />
		</SpecificationFrame>
	);
}

/** One term and its value inside a `SpecificationList`. */
export function SpecificationRow({
	term,
	children,
	className,
	...props
}: ComponentProps<"div"> & { term: ReactNode }) {
	return (
		<div
			data-slot="specification-row"
			className={classNames(
				"py-2.5 group-data-[layout=inline]/specification:flex group-data-[layout=inline]/specification:flex-wrap group-data-[layout=inline]/specification:items-baseline group-data-[layout=inline]/specification:justify-between group-data-[layout=inline]/specification:gap-x-4",
				className,
			)}
			{...props}
		>
			<dt className="group-data-[layout=inline]/specification:text-ink-muted group-data-[layout=line]/specification:inline group-data-[layout=line]/specification:after:content-[':']">
				{term}
			</dt>{" "}
			{/* A value too long to sit beside its term wraps under it and stays on the right. */}
			<dd className="min-w-0 wrap-anywhere group-data-[layout=inline]/specification:ml-auto group-data-[layout=inline]/specification:text-right group-data-[layout=line]/specification:inline">
				{children}
			</dd>
		</div>
	);
}
