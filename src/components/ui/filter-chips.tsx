"use client";

import Link from "next/link";
import { useEffect, useRef, type ComponentProps } from "react";
import { classNames } from "./class-names";
import { FILTER_CHIPS } from "./constants";
import type { FilterChipItem } from "./types";

/** Scrolls the row, and nothing around it, until the chosen chip is inside the row's padding. */
function revealChosen(row: HTMLElement) {
	const chip = row.querySelector("[aria-current]");
	// A row that is not shown has no size to measure.
	if (!chip || row.clientWidth === 0) return;

	const rowBox = row.getBoundingClientRect();
	const chipBox = chip.getBoundingClientRect();
	const { paddingLeft, paddingRight } = getComputedStyle(row);
	const fromStart = chipBox.left - rowBox.left - Number.parseFloat(paddingLeft);
	const pastEnd = chipBox.right - rowBox.right + Number.parseFloat(paddingRight);

	if (fromStart < 0) row.scrollLeft += fromStart;
	// A chip wider than the row keeps its start in sight.
	else if (pastEnd > 0) row.scrollLeft += Math.min(pastEnd, fromStart);
}

/**
 * A filter held in the URL, one link for each choice, in one row that scrolls sideways. The chosen
 * chip is brought into view. Padding given by `className` stands at the ends of the row, and the chips
 * scroll under it. Following a link keeps the scroll position of the page.
 */
export function FilterChips({
	items,
	label = FILTER_CHIPS.LANDMARK_NAME,
	className,
	...props
}: Omit<ComponentProps<"nav">, "children" | "ref"> & {
	items: FilterChipItem[];
	/** Accessible name of the landmark. */
	label?: string;
}) {
	const rowRef = useRef<HTMLElement>(null);
	const chosenHref = items.find((item) => item.isSelected)?.href;

	useEffect(() => {
		const row = rowRef.current;
		if (!row) return;

		// Reports once at the start, and again when a row that was hidden gets its size.
		const observer = new ResizeObserver(() => revealChosen(row));
		observer.observe(row);
		return () => observer.disconnect();
	}, [chosenHref]);

	return (
		<nav
			ref={rowRef}
			data-slot="filter-chips"
			aria-label={label}
			// The padding is room for the 44px a finger gets, which a scrolling box would otherwise scroll to.
			className={classNames(
				"flex min-w-0 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
				className,
			)}
			{...props}
		>
			<ul className="flex shrink-0 gap-2">
				{items.map((item) => (
					<li key={item.href} className="flex">
						<Link
							href={item.href}
							scroll={false}
							aria-current={item.isSelected ? "true" : undefined}
							className={classNames(
								// The ring is inside the chip, because the scrolling row would clip an outer one.
								"relative flex min-h-9 items-center gap-2 rounded-panel border px-4 text-small whitespace-nowrap transition-[scale,opacity,background-color,border-color,color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:opacity-85 focus-visible:-outline-offset-4 focus-visible:outline-current motion-safe:active:scale-[0.96] motion-reduce:transition-[opacity,background-color,border-color,color] pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-[5px]",
								item.isSelected
									? "border-action bg-action text-on-action forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none"
									: "border-ink/55",
							)}
						>
							{item.label}{" "}
							{item.count !== undefined && (
								<span className={classNames("tabular-nums", !item.isSelected && "text-ink-muted")}>
									{item.count}
								</span>
							)}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	);
}
