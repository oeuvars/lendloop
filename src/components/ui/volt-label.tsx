import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";

const voltLabelVariants = cva(
	// Volt selection and an ink focus ring would both vanish on the block.
	"inline-block rounded-panel bg-volt text-on-volt selection:bg-ink selection:text-ground [&_:focus-visible]:outline-on-volt",
	{
		variants: {
			size: {
				// 1.15em tall and 0.14em outside the column, so the text inside stays on it.
				// The negative margins keep the headline's line spacing unchanged.
				headline: "my-[-0.075em] ml-[-0.14em] px-[0.14em] leading-[1.15]",
				// A label block: it hangs left by its padding, so its text stays on the column.
				data: "-ml-1.5 rounded-label px-1.5 py-px text-data",
			},
		},
		defaultVariants: {
			size: "headline",
		},
	},
);

/** Black text on a volt block: a highlighted word, a big number, or a small data tag. */
export function VoltLabel({
	className,
	size,
	unit,
	asChild = false,
	children,
	...props
}: ComponentProps<"span"> &
	VariantProps<typeof voltLabelVariants> & {
		/** Set small and raised after the text, like the currency beside a price. */
		unit?: string;
		asChild?: boolean;
	}) {
	const Component = asChild ? Slot.Root : "span";

	return (
		<Component data-slot="volt-label" className={classNames(voltLabelVariants({ size }), className)} {...props}>
			<Slot.Slottable>{children}</Slot.Slottable>
			{unit && (
				<span data-slot="volt-label-unit" className="align-[1em] text-[0.42em] leading-none tracking-[-0.025em] [word-spacing:var(--title-word-space)]">
					{" "}
					{unit}
				</span>
			)}
		</Component>
	);
}
