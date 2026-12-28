"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Dialog } from "radix-ui";
import { Suspense } from "react";
import { classNames } from "@/components/ui/class-names";
import { NAVIGATION } from "@/components/ui/constants";
import { CountBadge } from "@/components/ui/count-badge";
import { Logo } from "@/components/ui/logo";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import { useDeskFrame } from "./desk-frame";
import { Pointer } from "./navigation-links";

/** Back to the list of the section, which is one segment up, with the query the list was narrowed by. */
function BackLink({ label, className }: { label: string; className: string }) {
	const pathname = usePathname() ?? "";
	const query = useSearchParams()?.toString();
	const list = pathname.slice(0, pathname.lastIndexOf("/"));

	return (
		// The pane restores the list's place itself.
		<Link href={query ? `${list}?${query}` : list} scroll={false} className={className}>
			<Pointer className="rotate-180" />
			{label}
		</Link>
	);
}

/**
 * The top of a phone screen: the logo, or the way back to the list, then the count of what waits and
 * the menu.
 */
export function PhoneBar({
	listTitle,
	isRaised = false,
}: {
	/** Set when something is opened. It names the list to go back to. */
	listTitle?: string;
	/** Whether the pane under the bar is a raised one, whose fill and space at the sides the bar takes. */
	isRaised?: boolean;
}) {
	const { links, setIsMenuRaised } = useDeskFrame();
	const waiting = links.find((link) => link.badge && link.badge.count > 0);
	const backClasses = "flex min-h-11 items-center gap-2 text-data";

	return (
		// A `pane` container as wide as the pane under it, so both turn wide at the same width.
		<header
			data-slot="phone-bar"
			className={classNames("@container/pane shrink-0 lg:hidden", isRaised && "bg-surface-raised")}
		>
			<div
				className={classNames(
					"flex h-14 items-center justify-between gap-3 px-6",
					isRaised && "pane-wide:px-10",
				)}
			>
				{listTitle === undefined ? (
					<Link href={links[0]?.href ?? PUBLIC_ROUTES.HOME} className="flex min-h-11 items-center">
						<Logo variant="mark" />
					</Link>
				) : (
					// The address of the list is unknown while the page prerenders.
					<Suspense
						fallback={
							<span className={backClasses}>
								<Pointer className="rotate-180" />
								{listTitle}
							</span>
						}
					>
						<BackLink label={listTitle} className={backClasses} />
					</Suspense>
				)}
				<div className="flex items-center">
					{waiting?.badge && (
						<Link href={waiting.href} className="flex min-h-11 min-w-11 items-center justify-end">
							<CountBadge {...waiting.badge} />
						</Link>
					)}
					{links.length > 0 && (
						// Pulled into the padding, so the lines stand on the edge of the page, 12px from the count.
						<Dialog.Trigger
							aria-label={NAVIGATION.OPEN_MENU_NAME}
							onClick={() => setIsMenuRaised(isRaised)}
							className="-mr-3 flex size-11 cursor-pointer items-center justify-center transition-[scale,opacity] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:opacity-75 motion-safe:active:scale-[0.96] motion-reduce:transition-opacity"
						>
							<svg
								viewBox="0 0 20 20"
								width="20"
								height="20"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.5"
								aria-hidden="true"
								focusable="false"
							>
								<path d="M1 6.25h18M1 13.75h18" />
							</svg>
						</Dialog.Trigger>
					)}
				</div>
			</div>
		</header>
	);
}
