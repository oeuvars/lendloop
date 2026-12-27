import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { STAGE_COUNT } from "./constants";
import { Skeleton } from "./skeleton";

/**
 * How many messages stand at one stage of delivery, as a list item read out in one sentence. Trouble
 * turns a count above zero red, and zero is quiet.
 *
 * Its rule stands 12px to its left, in the gap between two stages. Lay the list out with `gap-x-6` and
 * clip it with `overflow-x-clip`: then the first of every row has no rule, however the row breaks.
 */
export function StageCount({
	name,
	count,
	isCapped = false,
	meaning,
	isTrouble = false,
	isPending = false,
	className,
	...props
}: Omit<ComponentProps<"li">, "children"> & {
	/** The stage, for example "Queued". */
	name: string;
	count: number;
	/** There are more than `count`. */
	isCapped?: boolean;
	/** What standing at this stage means, without a full stop. */
	meaning: string;
	isTrouble?: boolean;
	/** The count is not known yet. The caller hides the list from screen readers. */
	isPending?: boolean;
}) {
	const total = `${count.toLocaleString(STAGE_COUNT.LOCALE)}${isCapped ? STAGE_COUNT.CAPPED_SUFFIX : ""}`;
	const tone = count === 0 ? "quiet" : isTrouble ? "trouble" : "plain";
	// A column holds three characters of display type. A longer count, such as four digits or a capped
	// one, takes the title step.
	const isLong = total.length > STAGE_COUNT.DISPLAY_MAX_LENGTH;

	return (
		<li
			data-slot="stage-count"
			data-tone={tone}
			className={classNames(
				"relative pt-3 pb-4 before:absolute before:inset-y-0 before:-left-3 before:border-l",
				className,
			)}
			{...props}
		>
			{!isPending && <span className="sr-only">{`${name}: ${total}. ${meaning}.`}</span>}
			<span aria-hidden="true" className="grid content-start">
				<span className="text-body">{name}</span>
				<span
					className={classNames(
						"mt-6 text-display-2 whitespace-nowrap",
						// 65% keeps large text at 3:1 against the pane.
						tone === "quiet" && "text-ink-muted/65",
						tone === "trouble" && "text-signal",
					)}
				>
					{/* Set inside the display line, so the row keeps its height and every count one baseline. */}
					{isPending ? (
						<Skeleton className="inline-block h-[0.7em] w-[1.5ch] align-baseline" />
					) : isLong ? (
						<span className="text-title">{total}</span>
					) : (
						total
					)}
				</span>
				<span className={classNames("mt-2 text-small", tone === "trouble" ? "text-signal" : "text-ink-muted")}>
					{meaning}
				</span>
			</span>
		</li>
	);
}
