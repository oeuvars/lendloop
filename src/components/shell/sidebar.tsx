"use client";

import { IconChevronLeft } from "@tabler/icons-react";
import Link from "next/link";
import { DropdownMenu, Tooltip } from "radix-ui";
import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { CountBadge } from "@/components/ui/count-badge";
import { Logo } from "@/components/ui/logo";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu/menu";
import { useThemePortal } from "@/components/ui/theme-scope";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import { SIDEBAR_ICONS } from "./constants";
import { MainNavigation, matchLink } from "./navigation-links";
import { SidebarNavIcon } from "./sidebar-icons";
import { ParentConnectorTip, SubmenuConnector } from "./sidebar-nav-connectors";
import type { NavigationLink, NavigationPlace } from "./types";
import { useSidebarOpen } from "./use-sidebar-open";

function NavTooltip({
	label,
	enabled,
	children,
}: {
	label: string;
	enabled: boolean;
	children: ReactNode;
}) {
	const portal = useThemePortal();

	if (!enabled) return children;

	return (
		<Tooltip.Root>
			<Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
			<Tooltip.Portal container={portal}>
				<Tooltip.Content
					side="right"
					sideOffset={10}
					className="z-50 rounded-panel border border-rule bg-surface-raised px-2.5 py-1 text-[12px] font-normal text-ink data-[state=closed]:pointer-events-none motion-safe:data-[state=open]:animate-[ui-popover-enter_140ms_var(--ease-ui)_both] motion-safe:data-[state=closed]:animate-[ui-fade-out_90ms_ease-out_forwards]"
				>
					{label}
				</Tooltip.Content>
			</Tooltip.Portal>
		</Tooltip.Root>
	);
}

function CollapsedGroupItem({
	link,
	isCurrent,
	place,
}: {
	link: NavigationLink;
	isCurrent: boolean;
	place: NavigationPlace | undefined;
}) {
	const places = link.places ?? [];

	return (
		<Menu>
			<NavTooltip label={link.label} enabled>
				<MenuTrigger
					aria-label={link.label}
					className={classNames(
						"group/link relative flex h-7 w-full cursor-pointer items-center justify-center rounded-panel transition-colors focus-visible:outline-offset-[-2px] pointer-coarse:min-h-11",
						isCurrent && !place ? "bg-surface text-ink" : "text-ink-muted hover:bg-surface hover:text-ink",
					)}
				>
					<SidebarNavIcon
						href={link.href}
						className={classNames(isCurrent ? "text-volt" : "text-ink-muted group-hover/link:text-ink")}
					/>
				</MenuTrigger>
			</NavTooltip>
			<MenuContent side="right" sideOffset={14} align="start" className="min-w-44 border-rule py-0">
				<DropdownMenu.Item asChild>
					<Link
						href={link.href}
						aria-current={isCurrent && !place ? "page" : undefined}
						className="flex min-h-8 items-center border-b border-rule px-3 text-[13px] font-title text-ink outline-none transition-colors hover:bg-surface data-highlighted:bg-surface"
					>
						{link.label}
					</Link>
				</DropdownMenu.Item>
				<div className="py-1">
					{places.map((option) => {
						const isOptionCurrent = option === place;
						return (
							<DropdownMenu.Item key={option.href} asChild>
								<Link
									href={option.href}
									aria-current={isOptionCurrent ? "page" : undefined}
									className={classNames(
										"flex min-h-7.5 items-center px-3 text-[13px] outline-none transition-colors hover:bg-surface hover:text-ink data-highlighted:bg-surface data-highlighted:text-ink",
										isOptionCurrent ? "bg-surface font-title text-ink" : "text-ink-muted",
									)}
								>
									{option.label}
								</Link>
							</DropdownMenu.Item>
						);
					})}
				</div>
			</MenuContent>
		</Menu>
	);
}

/**
 * The collapsible desktop sidebar (from 64rem), styled after cybership/v2:
 * header bar with brand lockup, floating edge collapse toggle, icon + sans nav rows
 * with curved submenu connectors, and a bordered footer account switcher.
 */
export function Sidebar({ links, account }: { links: NavigationLink[]; account?: ReactNode }) {
	const [isOpen, setIsOpen] = useSidebarOpen();

	return (
		<aside
			data-slot="sidebar"
			data-collapsed={!isOpen}
			className={classNames(
				"relative z-20 hidden shrink-0 flex-col border-r border-rule bg-surface-raised transition-[width] duration-200 ease-(--ease-ui) lg:flex",
				isOpen ? "w-sidebar" : "w-sidebar-closed",
			)}
		>
			<div className="absolute top-[8px] -right-[14px] z-30">
				<button
					type="button"
					aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
					aria-expanded={isOpen}
					onClick={() => setIsOpen(!isOpen)}
					className="flex size-7 cursor-pointer items-center justify-center rounded-panel border border-rule bg-surface text-ink-muted transition-colors hover:bg-ground hover:text-ink focus-visible:outline-offset-2"
				>
					<IconChevronLeft
						size={SIDEBAR_ICONS.SIZE}
						stroke={SIDEBAR_ICONS.STROKE_WIDTH}
						aria-hidden="true"
						className={classNames(
							"transition-transform duration-200 ease-(--ease-ui)",
							!isOpen && "rotate-180",
						)}
					/>
				</button>
			</div>

			<div className="flex h-full min-h-0 flex-col overflow-hidden">
				<div className="flex h-[45px] w-full shrink-0 items-center border-b border-rule px-3">
					<Link
						href={links[0]?.href ?? PUBLIC_ROUTES.HOME}
						aria-label="LendLoop home"
						className={classNames(
							"flex h-full w-full items-center focus-visible:outline-offset-[-2px]",
							isOpen ? "px-2" : "justify-center",
						)}
					>
						<Logo variant={isOpen ? "lockup" : "mark"} className="h-5" />
					</Link>
				</div>

				{links.length > 0 && (
					<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
						<Tooltip.Provider delayDuration={120}>
							<MainNavigation className="flex h-full w-full flex-col">
								{(address) => (
									<ul className="flex flex-col items-start gap-1">
										{links.map((link) => {
											const { isCurrent, place } = matchLink(link, address);
											const isMarked = isCurrent && !place;
											const hasPlaces = Boolean(link.places && link.places.length > 0);
											const activePlaceIndex = place && link.places ? link.places.indexOf(place) : -1;
											const badgeCount = link.badge?.count ?? 0;
											const collapsedLabel =
												badgeCount > 0 && link.badge ? `${link.label} (${link.badge.label})` : link.label;

											if (hasPlaces && !isOpen) {
												return (
													<li key={link.href} className="w-full">
														<CollapsedGroupItem link={link} isCurrent={isCurrent} place={place} />
													</li>
												);
											}

											return (
												<li key={link.href} className="w-full">
													<div className="relative w-full">
														{isOpen && isCurrent && activePlaceIndex >= 0 && <ParentConnectorTip />}
														<NavTooltip label={collapsedLabel} enabled={!isOpen}>
															<Link
																href={link.href}
																aria-current={isMarked ? "page" : undefined}
																aria-label={!isOpen ? collapsedLabel : undefined}
																className={classNames(
																	"group/link relative flex h-7 w-full items-center gap-2.5 rounded-panel text-[13px] tracking-[-0.01em] transition-colors focus-visible:outline-offset-[-2px] pointer-coarse:min-h-11",
																	isOpen ? "justify-start px-2" : "justify-center px-0",
																	isMarked
																		? "bg-surface font-title text-ink"
																		: "text-ink-muted hover:bg-surface hover:text-ink",
																)}
															>
																<SidebarNavIcon
																	href={link.href}
																	className={classNames(
																		isCurrent ? "text-volt" : "text-ink-muted group-hover/link:text-ink",
																	)}
																/>
																{isOpen ? (
																	<>
																		<span className="min-w-0 truncate">{link.label}</span>
																		{link.badge && <CountBadge {...link.badge} className="ml-auto" />}
																	</>
																) : (
																	badgeCount > 0 && (
																		<>
																			<span
																				aria-hidden="true"
																				className="absolute top-1 right-1 size-1.5 rounded-full bg-volt"
																			/>
																			{link.badge && <span className="sr-only">, {link.badge.label}</span>}
																		</>
																	)
																)}
															</Link>
														</NavTooltip>
													</div>

													{isOpen && isCurrent && link.places && (
														<ul className="flex flex-col">
															{link.places.map((option, optionIndex) => {
																const isOptionActive = option === place;
																const connectorState = isOptionActive
																	? "active"
																	: activePlaceIndex >= 0 && optionIndex < activePlaceIndex
																		? "before-active"
																		: activePlaceIndex >= 0 && optionIndex > activePlaceIndex
																			? "after-active"
																			: "idle";

																return (
																	<li key={option.href} className="group/sub relative w-full">
																		<SubmenuConnector state={connectorState} />
																		<Link
																			href={option.href}
																			aria-current={isOptionActive ? "page" : undefined}
																			className={classNames(
																				"relative flex h-7 w-full items-center rounded-panel pr-2 pl-[2.125rem] text-[13px] tracking-[-0.01em] transition-colors focus-visible:outline-offset-[-2px] pointer-coarse:min-h-11",
																				isOptionActive
																					? "bg-surface font-title text-ink"
																					: "text-ink-muted hover:bg-surface hover:text-ink",
																			)}
																		>
																			<span className="min-w-0 truncate">{option.label}</span>
																		</Link>
																	</li>
																);
															})}
														</ul>
													)}
												</li>
											);
										})}
									</ul>
								)}
							</MainNavigation>
						</Tooltip.Provider>
					</div>
				)}

				{account && (
					<div className="flex h-[56px] shrink-0 items-center justify-center border-t border-rule px-2">
						{account}
					</div>
				)}
			</div>
		</aside>
	);
}
