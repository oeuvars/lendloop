import type { CSSProperties, ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { longestWordWidth } from "@/components/ui/detail/longest-word";
import { Heading } from "@/components/ui/heading";

/**
 * The date and the headline, which stand the same in both layouts. The headline wraps only where it does not
 * fit. Under 48rem of width, where most headlines take two lines, it keeps room for two, so that a shorter
 * one moves nothing. It takes the focus when no card is left to take it.
 */
export function HomeHead({
	date,
	headline,
	className,
	children,
}: {
	date: string;
	headline: string;
	className?: string;
	/** What stands directly under the headline. */
	children?: ReactNode;
}) {
	return (
		// A container, so that `100cqi` in it is the width of the headline's line.
		<div data-slot="home-head" className={classNames("@container", className)}>
			<p className="text-data leading-6 text-ink-muted">{date}</p>
			<Heading
				tabIndex={-1}
				className="mt-3.5 min-h-[2lh] text-balance wrap-anywhere text-display-2 [--display-2:min(4rem,11.5cqi)] [--display-limit:max(1.75rem,100cqi/var(--longest-word))] @min-[48rem]:min-h-[1lh]"
				style={{ "--longest-word": longestWordWidth(headline) } as CSSProperties}
			>
				{headline}
			</Heading>
			{children}
		</div>
	);
}
