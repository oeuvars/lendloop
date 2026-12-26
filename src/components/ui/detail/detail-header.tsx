import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { classNames } from "../class-names";
import { Heading } from "../heading";
import { longestWordWidth } from "./longest-word";
import { Specifications } from "./specifications";

/**
 * The name of what is opened, its specifications, and whatever `children` adds under them. It owns the
 * space under it, so what follows directly adds none. A `className` with another bottom padding changes
 * that space. A `title` given as a string is small enough for its longest word to stand on one line, down
 * to a size of 2rem.
 *
 * A picture that hangs beside the name in a narrow pane sets `--picture-narrow-room` on the header to
 * how far down it reaches, and `children` then starts below it.
 */
export function DetailHeader({
	title,
	size = "large",
	specifications,
	hasStackedSpecifications = false,
	picture,
	className,
	children,
	...props
}: Omit<ComponentProps<"header">, "title"> & {
	title: ReactNode;
	/** `large` is for a name with the pane to itself, `medium` for one that shares it with a picture. */
	size?: "large" | "medium";
	specifications?: readonly string[];
	/** Keeps the specifications one under another in a narrow pane too. */
	hasStackedSpecifications?: boolean;
	/** A drawing that stands with the header. The text stays above it. */
	picture?: ReactNode;
}) {
	return (
		<header data-slot="detail-header" className={classNames("pb-6 pane-wide:pb-19", className)} {...props}>
			{/* A container, so that `100cqi` in it is the width of the title's line. */}
			<div
				className={classNames(
					"@container relative z-1",
					children && "pane-narrow:min-h-(--picture-narrow-room)",
				)}
			>
				<Heading
					className={classNames(
						"wrap-break-word text-balance text-display-2",
						"[--display-limit:max(2rem,100cqi/var(--longest-word))]",
						size === "large" && "pane-wide:text-display-1",
					)}
					style={
						typeof title === "string"
							? ({ "--longest-word": longestWordWidth(title) } as CSSProperties)
							: undefined
					}
				>
					{title}
				</Heading>
				{specifications && (
					<Specifications
						items={specifications}
						isStacked={hasStackedSpecifications}
						className={classNames(
							"mt-3 pane-wide:mt-4",
							// In a narrow pane they stand beside a picture. At this width and balanced, a line with
							// a Trusted Lender breaks before those two words and stays clear of it.
							hasStackedSpecifications && "pane-narrow:max-w-30 pane-narrow:text-balance",
						)}
					/>
				)}
			</div>
			{children && <div className="relative z-1 mt-3 empty:hidden pane-wide:mt-4">{children}</div>}
			{picture}
		</header>
	);
}
