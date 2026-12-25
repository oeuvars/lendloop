import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { classNames } from "../class-names";
import type { LoanBarState } from "./types";

// The fixed height shows the first line only. A note that does not fit beside the label wraps out of sight,
// and so does a label that does not fit whole in a bar with less than 3em of room, counted in the bar's own
// type size. The empty item ahead of them lets the label wrap, because the first item of a line never does.
// It is as high as the bar, and its margin takes back the gap after it.
const loanBarVariants = cva(
	"@container flex w-full flex-wrap content-start gap-x-2 overflow-hidden rounded-panel border border-transparent whitespace-nowrap before:-mr-2 before:h-full",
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
 * One stretch of days as a block. A label that does not fit is cut short where the bar has 3em of room, and
 * left out where it has less. The note at the right end shows only when both fit. A side the loan goes on
 * past has square corners.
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
				<span className="mr-auto flex h-full min-w-0 items-center @min-[3em]:max-w-full">
					<span className="truncate">{label}</span>
				</span>
			)}
			{note && <span className="flex h-full items-center text-data-small">{note}</span>}
		</div>
	);
}
