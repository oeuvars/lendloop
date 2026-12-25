import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { classNames } from "../class-names";
import type { LoanBarState } from "./types";

// The note wraps under the label when both do not fit, and the fixed height hides that second line.
const loanBarVariants = cva(
	"flex w-full flex-wrap content-start gap-x-2 overflow-hidden rounded-panel border border-transparent whitespace-nowrap",
	{
		variants: {
			state: {
				out: "bg-action text-on-action",
				late: "bg-signal-fill text-on-signal",
				asks: "bg-volt text-on-volt",
				approved: "border-ink bg-surface-raised text-ink",
				waiting: "border-dashed border-ink text-ink",
				booked: "bg-ground text-ink-muted",
			} satisfies Record<LoanBarState, string>,
			size: {
				medium: "h-10 pr-2 pl-3.5 text-body",
				small: "h-7 px-2 text-small",
			},
		},
	},
);

/**
 * One stretch of days as a block. The label is cut short to fit, and the note at the right end
 * shows only when both fit. A side the loan goes on past has square corners.
 */
export function LoanBar({
	state,
	label,
	note,
	size = "medium",
	continuesBefore = false,
	continuesAfter = false,
	className,
	...props
}: Omit<ComponentProps<"div">, "children"> & {
	state: LoanBarState;
	label?: string;
	note?: string;
	/** `medium` in a strip, `small` in a week. */
	size?: "medium" | "small";
	continuesBefore?: boolean;
	continuesAfter?: boolean;
}) {
	return (
		<div
			data-slot="loan-bar"
			data-state={state}
			className={classNames(
				loanBarVariants({ state, size }),
				continuesBefore && "rounded-l-none",
				continuesAfter && "rounded-r-none",
				className,
			)}
			{...props}
		>
			{label && (
				<span className="mr-auto flex h-full max-w-full min-w-0 items-center">
					<span className="truncate">{label}</span>
				</span>
			)}
			{note && <span className="flex h-full items-center text-data-small">{note}</span>}
		</div>
	);
}
