import { classNames } from "../class-names";

/**
 * The short facts under a name, in data type. They stack in a wide pane and share a wrapping line in a
 * narrow one, unless `isStacked` keeps them stacked at every width. Their lines stay together at the top
 * when a parent stretches the list.
 */
export function Specifications({
	items,
	isStacked = false,
	className,
}: {
	items: readonly string[];
	isStacked?: boolean;
	className?: string;
}) {
	if (items.length === 0) return null;

	return (
		<ul
			data-slot="specifications"
			className={classNames(
				"content-start wrap-break-word text-data text-ink-muted",
				isStacked ? "grid grid-cols-1 gap-0.5" : "flex flex-wrap gap-x-6 pane-wide:grid pane-wide:grid-cols-1 pane-wide:gap-0.5",
				className,
			)}
		>
			{items.map((item) => (
				<li key={item} className="min-w-0">
					{item}
				</li>
			))}
		</ul>
	);
}
