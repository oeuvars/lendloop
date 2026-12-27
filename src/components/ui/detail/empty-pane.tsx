import type { ComponentProps } from "react";

/** What a pane with nothing to open says. A `WidePane` that holds one leaves out its note. */
export function EmptyPane(props: ComponentProps<"div">) {
	return <div data-slot="empty-pane" {...props} />;
}
