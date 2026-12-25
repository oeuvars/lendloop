import { useId, type ComponentProps } from "react";
import { Subheading } from "../heading";
import { Queue } from "./queue";

/** Rows under a heading that says what they have in common. */
export function QueueGroup({
	title,
	children,
	className,
	...props
}: Omit<ComponentProps<"section">, "title"> & { title: string }) {
	const titleId = useId();

	return (
		<section data-slot="queue-group" aria-labelledby={titleId} className={className} {...props}>
			<Subheading id={titleId} className="px-6 pt-4 pb-2 text-small text-ink-muted">
				{title}
			</Subheading>
			<Queue>{children}</Queue>
		</section>
	);
}
