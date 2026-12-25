"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { classNames } from "./class-names";
import { TEXT_COUNT } from "./constants";
import { controlVariants, useField, useFieldControl } from "./field";

/**
 * A multi-line input. With `maxLength` it shows a live count under itself, on the line of the error
 * inside a `Field`, and tells a screen reader how much is left once the limit is near.
 */
export function Textarea({
	className,
	value,
	defaultValue,
	maxLength,
	onChange,
	...props
}: ComponentProps<"textarea">) {
	const limitId = useId();
	const rootRef = useRef<HTMLDivElement>(null);
	const [typedLength, setTypedLength] = useState(() => String(defaultValue ?? "").length);
	const control = useFieldControl(props);
	// Inside a field this box dissolves, so the text area and its count stand in the field's own grid.
	const isInField = useField() !== null;
	const length = value === undefined ? typedLength : String(value).length;
	const remaining = maxLength === undefined ? undefined : maxLength - length;
	const isNearLimit = remaining !== undefined && remaining <= TEXT_COUNT.ANNOUNCE_REMAINING;
	const describedBy =
		[control["aria-describedby"], maxLength !== undefined && limitId].filter(Boolean).join(" ") || undefined;

	// A form reset changes the text without firing `onChange`.
	useEffect(() => {
		const textarea = rootRef.current?.querySelector("textarea");
		const form = textarea?.form;
		if (!textarea || !form) return;

		const recount = () => setTypedLength(textarea.defaultValue.length);
		form.addEventListener("reset", recount);
		return () => form.removeEventListener("reset", recount);
	}, []);

	return (
		<div data-slot="textarea-root" ref={rootRef} className={isInField ? "contents" : undefined}>
			<textarea
				data-slot="textarea"
				className={classNames(controlVariants({ layout: "area" }), "col-span-2 block resize-y", className)}
				value={value}
				defaultValue={defaultValue}
				maxLength={maxLength}
				onChange={(event) => {
					setTypedLength(event.target.value.length);
					onChange?.(event);
				}}
				{...props}
				{...control}
				aria-describedby={describedBy}
			/>
			{maxLength !== undefined && (
				<>
					<p
						data-slot="textarea-count"
						aria-hidden="true"
						// Placed after the error in the field's grid, which puts the two on one line.
						className={classNames(
							"order-last col-start-2 mt-1.5 justify-self-end pl-3 text-right text-data-small tabular-nums",
							length < maxLength && "text-ink-muted",
						)}
					>
						{length} / {maxLength}
					</p>
					<p id={limitId} className="sr-only">
						{maxLength} {TEXT_COUNT.LIMIT}
					</p>
					<p aria-live="polite" className="sr-only">
						{isNearLimit &&
							`${remaining} ${remaining === 1 ? TEXT_COUNT.REMAINING_ONE : TEXT_COUNT.REMAINING_MANY}`}
					</p>
				</>
			)}
		</div>
	);
}
