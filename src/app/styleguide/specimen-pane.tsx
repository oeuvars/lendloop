import type { ReactNode } from "react";
import { RaisedPane } from "@/components/shell/raised-pane";
import { classNames } from "@/components/ui/class-names";

/**
 * A pane for the pieces that arrange themselves by the width of their pane. `opened` is the raised pane
 * of what is opened, `list` has the page's ground and the width of a list. `isNarrow` is as wide as a
 * phone.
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
					"[--lift:var(--surface-raised)]",
					isNarrow ? "w-full max-w-97.5" : "w-list max-w-full",
				)}
			>
				{children}
			</div>
		);
	}

	return <RaisedPane className={isNarrow ? "w-full max-w-97.5" : "w-full"}>{children}</RaisedPane>;
}
