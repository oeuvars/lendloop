import type { ComponentProps } from "react";
import { classNames } from "../class-names";

/**
 * What stands where a list with nothing in it would be, on a phone. From 64rem the opened pane beside
 * the list says it, with an `EmptyPane`, so this is hidden there.
 */
export function EmptyQueue({ className, ...props }: ComponentProps<"div">) {
	return <div data-slot="empty-queue" className={classNames("px-6 pt-4 pb-6 lg:hidden", className)} {...props} />;
}
