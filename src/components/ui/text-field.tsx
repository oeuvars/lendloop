"use client";

import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { controlVariants, useFieldControl } from "./field";

/** A one-line input. Put it in a `Field`, or give it its own accessible name. */
export function TextField({ className, type = "text", ...props }: ComponentProps<"input">) {
	const control = useFieldControl(props);

	return (
		<input
			data-slot="text-field"
			type={type}
			className={classNames(controlVariants(), className)}
			{...props}
			{...control}
		/>
	);
}
