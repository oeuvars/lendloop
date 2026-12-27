import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { ArrowUpRightGlyph } from "./glyphs";

/** The button's classes, for elements that have to look like a button without being one. */
export const buttonVariants = cva(
	// The transparent border keeps every variant the same size as the outlined ones.
	"group/button relative inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-panel border border-transparent text-center transition-[scale,opacity,background-color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:opacity-85 disabled:pointer-events-none disabled:opacity-40 aria-busy:pointer-events-none aria-busy:opacity-60 motion-safe:aria-busy:animate-pulse motion-reduce:transition-[opacity,background-color] motion-reduce:active:opacity-70",
	{
		variants: {
			variant: {
				// The fill changes under the pointer, because nobody sees a volt button fade.
				primary: "bg-button text-on-button hover:bg-button-hover hover:opacity-100",
				// The border of an outlined button is its text color, also where a caller changes it.
				secondary: "border-current text-ink",
				destructive: "border-current text-signal",
				"destructive-solid": "bg-signal-fill text-on-signal",
				quiet: "text-ink underline decoration-1 underline-offset-4 pointer-coarse:min-w-11",
			},
			size: {
				medium: "min-h-11 py-2 text-data leading-[1.2]",
				// 32px to look at, 44px to touch.
				small: "min-h-8 py-1 text-data-small leading-[1.2] pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-[7px]",
			},
		},
		compoundVariants: [
			{ variant: ["primary", "secondary", "destructive", "destructive-solid"], size: "medium", className: "px-6 max-[22.5rem]:px-5" },
			{ variant: ["primary", "secondary", "destructive", "destructive-solid"], size: "small", className: "px-4" },
			// Words with a line under them, 32px high at either size and 44px to touch. No border, because
			// forced colors would paint a transparent one.
			{
				variant: "quiet",
				size: ["medium", "small"],
				className:
					"min-h-8 rounded-none border-0 py-1 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5",
			},
		],
		defaultVariants: {
			variant: "primary",
			size: "medium",
		},
	},
);

/**
 * A pill button. `isPending` dims and pulses it without changing its size, and drops its
 * press handler while keeping focus on it. Pass `isStatic` where press scale would distract.
 * With `asChild`, the child element is the button.
 */
export function Button({
	className,
	variant,
	size,
	asChild = false,
	hasArrow = false,
	isPending = false,
	isStatic = false,
	children,
	...props
}: ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
		hasArrow?: boolean;
		isPending?: boolean;
		isStatic?: boolean;
	}) {
	const Component = asChild ? Slot.Root : "button";
	const isPill = variant !== "quiet";

	return (
		<Component
			data-slot="button"
			className={classNames(
				buttonVariants({ variant, size }),
				!isStatic && "motion-safe:not-disabled:not-aria-disabled:active:scale-[0.96]",
				// Optical balance: 2px less padding on the trailing icon side of a pill.
				hasArrow &&
					isPill &&
					(size === "small" ? "pe-3.5" : "pe-5.5 max-[22.5rem]:pe-4.5"),
				className,
			)}
			{...props}
			{...(isPending && {
				"aria-busy": true,
				"aria-disabled": true,
				onClick: undefined,
				// Stops a second submit without `disabled`, which would drop focus.
				type: asChild ? undefined : "button",
			})}
		>
			<Slot.Slottable>{children}</Slot.Slottable>
			{hasArrow && (
				<ArrowUpRightGlyph
					className={classNames(
						size === "small" ? "size-3" : "size-3.5",
						"motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-(--ease-ui) motion-safe:group-hover/button:translate-x-[1.5px] motion-safe:group-hover/button:-translate-y-[1.5px]",
					)}
				/>
			)}
		</Component>
	);
}
