"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, type ComponentProps, type ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { NAVIGATION } from "@/components/ui/constants";
import { paths } from "@/lib/routes";
import type { PageAddress } from "@/lib/routes/types";
import type { NavigationLink } from "./types";

/** The address of the page that is showing. Suspends while a route with an unknown id prerenders. */
export function usePageAddress(): PageAddress {
	return { pathname: usePathname() ?? "", searchParams: useSearchParams() ?? new URLSearchParams() };
}

/**
 * Whether the address is within a link or one of its places, and which of the places shows, if any.
 */
export function matchLink(link: NavigationLink, address: PageAddress | null) {
	if (!address) return { isCurrent: false, place: undefined };

	const place = link.places?.find((candidate) => paths.isCurrent(candidate.href, address));

	return { isCurrent: place !== undefined || paths.isCurrent(link.href, address), place };
}

/** The wedge that marks the place that is showing. Drawn, so that forced colors keep it. */
export function Pointer({ className, ...props }: ComponentProps<"svg">) {
	return (
		<svg
			data-slot="pointer"
			viewBox="0 0 10 8"
			width="10"
			height="8"
			fill="currentColor"
			aria-hidden="true"
			focusable="false"
			className={classNames("shrink-0", className)}
			{...props}
		>
			<path d="M0 0 10 4 0 8Z" />
		</svg>
	);
}

function LocatedList({ children }: { children: (address: PageAddress | null) => ReactNode }) {
	return children(usePageAddress());
}

/** The main navigation. `children` renders the list for an address, or for none while it is unknown. */
export function MainNavigation({
	className,
	children,
}: {
	className?: string;
	children: (address: PageAddress | null) => ReactNode;
}) {
	return (
		<nav aria-label={NAVIGATION.LANDMARK_NAME} className={className}>
			<Suspense fallback={children(null)}>
				<LocatedList>{children}</LocatedList>
			</Suspense>
		</nav>
	);
}
