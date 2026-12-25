import Link from "next/link";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";

/**
 * A link in running text. An address inside the app is followed without a page load, and any other,
 * such as `mailto:`, is left to the browser.
 */
export function TextLink({ href, className, ...props }: ComponentProps<"a"> & { href: string }) {
	// Two slashes start an address on another host.
	const isInApp = href.startsWith("/") && !href.startsWith("//");
	const Anchor = isInApp ? Link : "a";

	return (
		<Anchor
			data-slot="text-link"
			href={href}
			className={classNames(
				// The padding of an inline link widens what a finger can hit and moves no line.
				"text-ink underline decoration-1 underline-offset-4 hover:decoration-2 pointer-coarse:py-3",
				className,
			)}
			{...props}
		/>
	);
}
