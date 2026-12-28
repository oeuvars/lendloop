import Link from "next/link";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { Logo } from "./logo";

/** The top bar of a screen without navigation. With `href`, the logo links there. */
export function LogoBar({ href, className, children, ...props }: ComponentProps<"header"> & { href?: string }) {
	return (
		<header
			data-slot="logo-bar"
			className={classNames("flex h-14 items-center justify-between border-b px-4 md:px-8", className)}
			{...props}
		>
			{href ? (
				<Link href={href} className="flex min-h-11 items-center">
					<Logo variant="mark" />
				</Link>
			) : (
				<Logo variant="mark" />
			)}
			{children}
		</header>
	);
}
