"use client";

import { useContext, type ComponentProps } from "react";
import { classNames } from "../class-names";
import { IsListedContext } from "./queue";

/** A sentence in a list, for example what will show under a heading that has no rows yet. */
export function QueueNote({ className, ...props }: ComponentProps<"p">) {
	const isListed = useContext(IsListedContext);
	const note = <p data-slot="queue-note" className={classNames("px-6 pb-3 text-body", className)} {...props} />;

	return isListed ? <li>{note}</li> : note;
}
