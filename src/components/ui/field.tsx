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
				area: "min-h-47.5 py-2.5",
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
 *
 * It is a grid of two columns, and the element around the control draws no box, so that a `Textarea`
 * can set its count on the line of the error: the error at the left, the count at the right.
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
	const hasHint = Boolean(hint) || isOptional;
	const describedBy = [hasHint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

	return (
		<div
			data-slot="field"
			className={classNames(
				// A count brings its own space to the left, so an error without one has the whole width.
				"relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] content-start",
				className,
			)}
			{...props}
		>
			<div data-slot="field-head" className="col-span-2 mb-1.5 flex flex-wrap gap-x-3 text-small">
				<label data-slot="field-label" id={labelId} htmlFor={controlId}>
					{label}
				</label>
				{hasHint && (
					<p data-slot="field-hint" id={hintId} className="flex min-w-0 flex-wrap gap-x-3 text-ink-muted">
						{hint && <span className="min-w-0">{hint}</span>}
						{isOptional && <span>{FIELD.OPTIONAL}</span>}
					</p>
				)}
			</div>
			<div data-slot="field-control" className="contents *:col-span-2">
				<FieldContext value={{ controlId, labelId, describedBy, isInvalid: Boolean(error) }}>
					{children}
				</FieldContext>
			</div>
			{count !== undefined && (
				<div
					data-slot="field-count"
					className="order-last col-start-2 mt-1.5 justify-self-end pl-3 text-data-small text-ink-muted tabular-nums"
				>
					{count}
				</div>
			)}
			{/* Always present, so a screen reader hears an error that arrives later. */}
			<div aria-live="polite" className="col-start-1">
				{error && (
					<p data-slot="field-error" id={errorId} className="mt-1.5 text-small wrap-break-word text-signal">
						{ERROR_TEXT.PREFIX} {error}
					</p>
				)}
			</div>
		</div>
	);
}
