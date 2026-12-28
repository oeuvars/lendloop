"use client";

import Link from "next/link";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { NAVIGATION } from "@/components/ui/constants";
import { CountBadge } from "@/components/ui/count-badge";
import { Logo } from "@/components/ui/logo";
import { useThemePortal } from "@/components/ui/theme-scope";
import { MainNavigation, matchLink, Pointer } from "./navigation-links";
import type { NavigationLink } from "./types";

/**
 * The full-screen menu of a phone. It is the content of the frame's dialog, which the button of the
 * phone bar opens.
 */
export function PhoneMenu({
	links,
	account,
	isRaised,
	onFollow,
}: {
	links: NavigationLink[];
	account?: ReactNode;
	/** Whether the bar that opened the menu is raised. The menu takes the same space at the sides. */
	isRaised: boolean;
	/** Closes the menu, also for the link of the page that is showing. */
	onFollow: () => void;
}) {
	const portal = useThemePortal();

	return (
		<Dialog.Portal container={portal}>
			{/* Holds the page under the menu still. */}
			<Dialog.Overlay className="fixed inset-0 z-40 data-[state=closed]:pointer-events-none" />
			<Dialog.Content
				data-slot="phone-menu"
				aria-describedby={undefined}
				className="@container/pane fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-linear-to-b from-ground to-ground-deep text-ink data-[state=closed]:pointer-events-none motion-safe:data-[state=open]:animate-[ui-drawer-enter_240ms_var(--ease-drawer)_both] motion-safe:data-[state=closed]:animate-[ui-drawer-exit_150ms_ease-out_forwards] motion-reduce:data-[state=open]:animate-[ui-fade-in_150ms_ease-out_both] motion-reduce:data-[state=closed]:animate-[ui-fade-out_120ms_ease-out_forwards]"
			>
				<Dialog.Title className="sr-only">{NAVIGATION.MENU_TITLE}</Dialog.Title>
				<div className={classNames("flex shrink-0 grow flex-col px-6", isRaised && "pane-wide:px-10")}>
					<div className="flex h-14 items-center justify-between">
						<Logo variant="mark" aria-hidden="true" />
						<Dialog.Close
							aria-label={NAVIGATION.CLOSE_MENU_NAME}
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
								<path d="M3.5 3.5l13 13M16.5 3.5l-13 13" />
							</svg>
						</Dialog.Close>
					</div>
					<MainNavigation className="mt-8">
						{(address) => (
							<ul className="grid justify-items-start gap-2">
								{links.map((link, index) => {
									const { isCurrent } = matchLink(link, address);

									return (
										<li
											key={link.href}
											style={{ animationDelay: `${Math.min(index, 6) * 35}ms` }}
											className="motion-safe:animate-[ui-menu-item-in_220ms_var(--ease-ui)_both] motion-reduce:animate-[ui-fade-in_150ms_ease-out_both]"
										>
											<Link
												href={link.href}
												onClick={onFollow}
												aria-current={isCurrent ? "page" : undefined}
												className="relative flex items-start gap-2 text-display-2"
											>
												{isCurrent && <Pointer className="absolute top-[0.47em] -left-4" />}
												{link.label}{" "}
												{link.badge && <CountBadge {...link.badge} size="large" className="mt-2" />}
											</Link>
										</li>
									);
								})}
							</ul>
						)}
					</MainNavigation>
					{account && <div className="mt-auto pt-8">{account}</div>}
				</div>
			</Dialog.Content>
		</Dialog.Portal>
	);
}
