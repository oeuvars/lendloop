import type { ReactNode } from "react";
import { RaisedPane } from "@/components/shell/raised-pane";
import { classNames } from "@/components/ui/class-names";

/**
 * A pane for the pieces that arrange themselves by the width of their pane. `opened` is the raised pane
 * of what is opened, `list` has the page's ground and the width of a list. `isNarrow` is as wide as a
 * phone.
 *
 * Under `sm` a pane goes to both edges of the window, past the padding of the page and of the theme, because
 * a pane of the app is as wide as the phone and what is inside does not fit a narrower one. A list takes the
 * ground with it there, so that the page's own does not show at its sides in the other theme.
 */
export function SpecimenPane({
	kind = "opened",
	isNarrow = false,
	children,
}: {
	kind?: "opened" | "list";
	isNarrow?: boolean;
	children: ReactNode;
}) {
	if (kind === "list") {
		return (
			<div
				className={classNames(
					"[--lift:var(--surface-raised)] max-sm:-mx-8 max-sm:w-[calc(100%+4rem)] max-sm:max-w-none max-sm:bg-ground",
					isNarrow ? "w-full max-w-97.5" : "w-list max-w-full",
				)}
			>
				{children}
			</div>
		);
	}

	return (
		<RaisedPane
			className={classNames(
				"max-sm:-mx-8 max-sm:w-[calc(100%+4rem)] max-sm:max-w-none",
				isNarrow ? "w-full max-w-97.5" : "w-full",
			)}
		>
			{children}
		</RaisedPane>
	);
}
