"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { classNames } from "./class-names";
import { TEXT_COUNT } from "./constants";
import { controlVariants, useFieldControl } from "./field";

/**
 * A multi-line input. With `maxLength` it shows a live count under itself and tells a screen
 * reader how much is left once the limit is near.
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
		<div data-slot="textarea-root" ref={rootRef}>
			<textarea
				data-slot="textarea"
				className={classNames(controlVariants({ layout: "area" }), "block resize-y", className)}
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
						className={classNames(
							"mt-1 text-right text-data tabular-nums",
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
