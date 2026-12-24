import Link from "next/link";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { FILTER_CHIPS } from "./constants";
import type { FilterChipItem } from "./types";

/**
 * A filter held in the URL, one link for each choice. The selected link is a volt block.
 * Following a link keeps the scroll position.
 */
export function FilterChips({
	items,
	label = FILTER_CHIPS.LANDMARK_NAME,
	...props
}: Omit<ComponentProps<"nav">, "children"> & {
	items: FilterChipItem[];
	/** Accessible name of the landmark. */
	label?: string;
}) {
	return (
		<nav data-slot="filter-chips" aria-label={label} {...props}>
			<ul className="flex flex-wrap gap-2">
				{items.map((item) => (
					<li key={item.href}>
						<Link
							href={item.href}
							scroll={false}
							aria-current={item.isSelected ? "true" : undefined}
							className={classNames(
								"flex min-h-8 items-center gap-2 rounded-panel border px-3 text-data pointer-coarse:min-h-11",
								item.isSelected
									? "border-volt bg-volt text-on-volt selection:bg-ink selection:text-ground"
									: "border-ink/40 hover:bg-surface-raised",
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
