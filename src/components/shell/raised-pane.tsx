import type { ComponentProps, RefCallback, RefObject } from "react";
import { classNames } from "@/components/ui/class-names";

/**
 * The raised surface of what is opened, or of a page that is one pane. It is the `pane` container, so
 * what is inside arranges itself by its width, and from 64rem it scrolls by itself. `className` goes
 * to the pane, the padding is on the column inside, which is at least as high as the pane, so what it
 * holds can stand at its foot. The phone bar and the menu it opens take the same padding at the sides.
 */
export function RaisedPane({
	as: Element = "div",
	className,
	children,
	...props
}: Omit<ComponentProps<"div">, "ref"> & {
	as?: "div" | "main";
	/** An object for the `div`, or a callback that takes either element. Both fit both tags. */
	ref?: RefObject<HTMLDivElement | null> | RefCallback<HTMLElement>;
}) {
	return (
		<Element
			data-slot="raised-pane"
			// Takes the focus from a skip link, from `usePaneFocus` and from the "Try again" of a failure.
			// A `SplitPane` also gives it when a phone moves to the pane, and when a wide window loses the
			// focus to a change of address.
			tabIndex={-1}
			className={classNames(
				"@container/pane flex min-w-0 grow flex-col bg-surface-raised [--lift:var(--ground)] focus-visible:outline-none lg:overflow-y-auto lg:overscroll-contain",
				className,
			)}
			{...props}
		>
			{/* A picture is cut off at the pane's edge, and a sticky bar inside still sticks. */}
			<div className="relative flex min-h-full shrink-0 grow flex-col overflow-x-clip px-6 pt-3 pb-8 pane-wide:p-10">
				{children}
			</div>
		</Element>
	);
}
