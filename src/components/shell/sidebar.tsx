"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { CountBadge } from "@/components/ui/count-badge";
import { Logo } from "@/components/ui/logo";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import { MainNavigation, matchLink, Pointer } from "./navigation-links";
import type { NavigationLink } from "./types";

/** The pointer hangs 18px left of the words, level with them. */
function SidebarPointer() {
	return <Pointer className="absolute top-1/2 -left-4.5 -translate-y-1/2" />;
}

/** Where you are, from 64rem: the logo, the links with the places of the current one, and the account. */
export function Sidebar({ links, account }: { links: NavigationLink[]; account?: ReactNode }) {
	return (
		<header
			data-slot="sidebar"
			className="hidden w-sidebar shrink-0 flex-col overflow-y-auto overscroll-contain pt-5 pr-6 pb-6 pl-8 lg:flex"
		>
			<Link
				href={links[0]?.href ?? PUBLIC_ROUTES.HOME}
				className="relative flex w-fit shrink-0 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5"
			>
				<Logo />
			</Link>
			{links.length > 0 && (
				<MainNavigation className="mt-6.75">
					{(address) => (
						<ul>
							{links.map((link, position) => {
								const { isCurrent, place } = matchLink(link, address);
								// One pointer shows the place, on the most exact entry.
								const isMarked = isCurrent && !place;

								return (
									<li key={link.href}>
										<Link
											href={link.href}
											aria-current={isMarked ? "page" : undefined}
											className="group/link relative flex min-h-10 items-center justify-between gap-2 text-data pointer-coarse:min-h-11"
										>
											{isMarked && <SidebarPointer />}
											<span className="underline-offset-6 group-hover/link:underline">{link.label}</span>{" "}
											{link.badge && <CountBadge {...link.badge} />}
										</Link>
										{isCurrent && link.places && (
											<ul className={classNames(position < links.length - 1 && "mb-2")}>
												{link.places.map((option) => (
													<li key={option.href}>
														<Link
															href={option.href}
															aria-current={option === place ? "page" : undefined}
															className="relative flex min-h-7 items-center text-small text-ink-muted hover:text-ink aria-[current=page]:text-ink pointer-coarse:min-h-11"
														>
															{option === place && <SidebarPointer />}
															{option.label}
														</Link>
													</li>
												))}
											</ul>
										)}
									</li>
								);
							})}
						</ul>
					)}
				</MainNavigation>
			)}
			{account && <div className="mt-auto pt-6">{account}</div>}
		</header>
	);
}
