import type { CSSProperties, ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { longestWordWidth, titleWidth } from "@/components/ui/detail/longest-word";
import { Heading } from "@/components/ui/heading";

/**
 * The date and the headline, which stand the same in both layouts. The headline takes two lines, also when
 * one would hold it, so that a shorter one moves nothing and leaves no hole. It takes the focus when no card
 * is left to take it.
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
			{/* Narrower than the whole headline, whose estimate is up to a fifth too wide, and never than a word. */}
			<Heading
				tabIndex={-1}
				className="mt-3.5 min-h-[2lh] max-w-[max(calc(var(--longest-word)*1em),min(10.5em,calc(var(--title-width)*0.7em)))] text-balance wrap-anywhere text-display-2 [--display-2:min(4rem,11.5cqi)] [--display-limit:max(1.75rem,100cqi/var(--longest-word))]"
				style={
					{
						"--longest-word": longestWordWidth(headline),
						"--title-width": titleWidth(headline),
					} as CSSProperties
				}
			>
				{headline}
			</Heading>
			{children}
		</div>
	);
}
