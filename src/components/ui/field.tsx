"use client";

import { cva } from "class-variance-authority";
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from "react";
import { classNames } from "./class-names";
import { ERROR_TEXT, FIELD } from "./constants";
import type { FieldContextValue, FieldControlAttributes } from "./types";

/** The box shared by every control that is typed into or picked from. */
export const controlVariants = cva(
	// Ink at 55% holds 3:1 against the field and against the deepest ground.
	"w-full min-w-0 rounded-panel border border-ink/55 bg-surface px-3 text-body text-ink placeholder:text-ink-muted aria-invalid:border-signal disabled:cursor-not-allowed disabled:opacity-40",
	{
		variants: {
			layout: {
				line: "h-11",
				area: "min-h-28 py-2.5",
			},
		},
		defaultVariants: {
			layout: "line",
		},
	},
);

const FieldContext = createContext<FieldContextValue | null>(null);

/** The surrounding field, or null outside one. */
export function useField() {
	return useContext(FieldContext);
}

/**
 * The attributes a control spreads so the surrounding `Field` labels and describes it.
 * Inside a field the field's id wins. Outside one the control keeps its own attributes.
 */
export function useFieldControl({
	id,
	"aria-describedby": describedBy,
	"aria-invalid": isInvalid,
}: FieldControlAttributes): FieldControlAttributes {
	const field = useField();

	return {
		id: field?.controlId ?? id,
		"aria-describedby": [field?.describedBy, describedBy].filter(Boolean).join(" ") || undefined,
		"aria-invalid": isInvalid ?? (field?.isInvalid || undefined),
	};
}

/**
 * A label, hint, and error around one control. `TextField`, `Textarea`, `SelectTrigger`,
 * `DateRangeCalendar`, and `Switch` wire themselves to it. `id` becomes the control's id.
 * Write `error` as a sentence without a prefix, because the field adds one.
 */
export function Field({
	label,
	hint,
	error,
	isOptional = false,
	count,
	id,
	className,
	children,
	...props
}: Omit<ComponentProps<"div">, "id"> & {
	label: ReactNode;
	hint?: ReactNode;
	error?: ReactNode;
	isOptional?: boolean;
	/** A character count, set under the control at the right. `Textarea` draws its own. */
	count?: ReactNode;
	id?: string;
}) {
	const generatedId = useId();
	const controlId = id ?? generatedId;
	const labelId = `${controlId}-label`;
	const hintId = `${controlId}-hint`;
	const errorId = `${controlId}-error`;
	const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

	return (
		<div data-slot="field" className={classNames("flex min-w-0 flex-col", className)} {...props}>
			<label data-slot="field-label" id={labelId} htmlFor={controlId} className="text-data">
				{label}
				{isOptional && <span className="ml-2 text-ink-muted">{FIELD.OPTIONAL}</span>}
			</label>
			{hint && (
				<p data-slot="field-hint" id={hintId} className="mt-1 text-small text-ink-muted">
					{hint}
				</p>
			)}
			<div data-slot="field-control" className="mt-2">
				<FieldContext value={{ controlId, labelId, describedBy, isInvalid: Boolean(error) }}>
					{children}
				</FieldContext>
			</div>
			{count !== undefined && (
				<div data-slot="field-count" className="mt-1 self-end text-data text-ink-muted tabular-nums">
					{count}
				</div>
			)}
			{/* Always present, so a screen reader hears an error that arrives later. */}
			<div aria-live="polite">
				{error && (
					<p data-slot="field-error" id={errorId} className="mt-2 text-small text-signal">
						{ERROR_TEXT.PREFIX} {error}
					</p>
				)}
			</div>
		</div>
	);
}
