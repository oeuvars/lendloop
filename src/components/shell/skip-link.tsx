import type { ComponentProps } from "react";
import { classNames } from "@/components/ui/class-names";

/** A link that shows only while it has the focus, to jump past what comes before its target. */
export function SkipLink({ className, ...props }: ComponentProps<"a">) {
	return (
		<a
			data-slot="skip-link"
			className={classNames(
				"absolute top-2 left-2 z-50 -translate-y-[200%] rounded-panel bg-action px-5 py-3 text-data text-on-action focus:translate-y-0",
				className,
			)}
			{...props}
		/>
	);
}
