"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { Suspense, useId, useState, type ComponentProps, type ReactNode } from "react";
import { classNames } from "./class-names";
import { NAVIGATION } from "./constants";
import { CountBadge } from "./count-badge";
import { CloseGlyph, MenuGlyph, PointerGlyph } from "./glyphs";
import { useThemePortal } from "./theme-scope";
import type { NavigationLink } from "./types";

interface NavigationListProps {
	links: NavigationLink[];
	/** The top bar, or the full-screen menu on a phone. */
	placement: "bar" | "menu";
	pathname?: string;
	onFollow?: () => void;
}

function NavigationList({ links, placement, pathname, onFollow }: NavigationListProps) {
	const isMenu = placement === "menu";

	return (
		<ul data-slot="navigation-list" className={isMenu ? "flex flex-col" : "flex items-center gap-6"}>
			{links.map((link) => {
				const isCurrent =
					link.isCurrent ?? (pathname === link.href || Boolean(pathname?.startsWith(`${link.href}/`)));

				return (
					<li key={link.href}>
						<Link
							href={link.href}
							onClick={onFollow}
							aria-current={isCurrent ? "page" : undefined}
							className={classNames(
								"group/link flex items-center",
								isMenu ? "min-h-16 gap-3 border-b py-3 text-display-2" : "min-h-11 gap-2 text-data",
							)}
						>
							{isMenu && <PointerGlyph className={isCurrent ? undefined : "invisible"} />}
							<span
								className={
									isMenu
										? undefined
										: "underline-offset-[0.6em] group-hover/link:underline group-aria-[current=page]/link:underline group-aria-[current=page]/link:decoration-2"
								}
							>
								{link.label}
							</span>{" "}
							{link.badge && <CountBadge {...link.badge} />}
						</Link>
					</li>
				);
			})}
		</ul>
	);
}

function LocatedNavigationList(props: Omit<NavigationListProps, "pathname">) {
	return <NavigationList {...props} pathname={usePathname()} />;
}

// The pathname is unknown while a dynamic route prerenders, so the links render unmarked first.
function NavigationLandmark({ className, ...props }: Omit<NavigationListProps, "pathname"> & { className?: string }) {
	return (
		<nav aria-label={NAVIGATION.LANDMARK_NAME} className={className}>
			<Suspense fallback={<NavigationList {...props} />}>
				<LocatedNavigationList {...props} />
			</Suspense>
		</nav>
	);
}

/**
 * The signed-in frame: a slim top bar over the page's `main`. Under 48rem of bar width the
 * links move into a full-screen menu, and the bar keeps the wordmark, the first pending count,
 * and the account. Render it inside a `ThemeScope` so the menu keeps the theme.
 */
export function NavigationShell({
	links,
	account,
	skipLabel,
	className,
	children,
	...props
}: ComponentProps<"div"> & {
	links: NavigationLink[];
	/** The account control, shown at the right of the bar at every width. */
	account?: ReactNode;
	skipLabel: string;
}) {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const portal = useThemePortal();
	const mainId = useId();
	const pending = links.find((link) => link.badge && link.badge.count > 0);
	const homeHref = links[0]?.href ?? "/";
	const glyphButtonClasses = "flex size-11 cursor-pointer items-center justify-center";

	return (
		<div data-slot="navigation-shell" className={classNames("relative flex min-h-dvh flex-col", className)} {...props}>
			<a
				href={`#${mainId}`}
				className="absolute top-2 left-2 z-50 -translate-y-[200%] rounded-full bg-action px-5 py-3 text-data text-on-action focus:translate-y-0"
			>
				{skipLabel}
			</a>
			{/* The bar lays itself out by its own width. Only the bar is a container, so nothing fixed in `main` is trapped. */}
			<header data-slot="navigation-bar" className="@container/bar border-b">
				<div className="flex h-14 items-center gap-8 px-4 @3xl/bar:px-8">
					<Link href={homeHref} className="flex min-h-11 items-center text-heading">
						{NAVIGATION.WORDMARK}
					</Link>
					<NavigationLandmark links={links} placement="bar" className="hidden @3xl/bar:block" />
					<div className="ml-auto flex items-center gap-1 @3xl/bar:gap-4">
						{pending?.badge && (
							<Link href={pending.href} className={classNames(glyphButtonClasses, "@3xl/bar:hidden")}>
								<CountBadge {...pending.badge} />
							</Link>
						)}
						{account && (
							<div data-slot="navigation-account" className="flex min-h-11 items-center">
								{account}
							</div>
						)}
						<Dialog.Root open={isMenuOpen} onOpenChange={setIsMenuOpen}>
							<Dialog.Trigger
								aria-label={NAVIGATION.OPEN_MENU_NAME}
								className={classNames(glyphButtonClasses, "@3xl/bar:hidden")}
							>
								<MenuGlyph />
							</Dialog.Trigger>
							<Dialog.Portal container={portal}>
								<Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
								<Dialog.Content
									data-slot="navigation-menu"
									aria-describedby={undefined}
									className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-surface px-4 pb-8 text-ink"
								>
									<Dialog.Title className="sr-only">{NAVIGATION.MENU_TITLE}</Dialog.Title>
									<div className="flex h-14 shrink-0 items-center justify-between border-b">
										<span aria-hidden="true" className="text-heading">
											{NAVIGATION.WORDMARK}
										</span>
										<Dialog.Close aria-label={NAVIGATION.CLOSE_MENU_NAME} className={glyphButtonClasses}>
											<CloseGlyph />
										</Dialog.Close>
									</div>
									<NavigationLandmark links={links} placement="menu" onFollow={() => setIsMenuOpen(false)} />
								</Dialog.Content>
							</Dialog.Portal>
						</Dialog.Root>
					</div>
				</div>
			</header>
			<main id={mainId} tabIndex={-1} className="grow px-4 py-8 focus-visible:outline-none md:px-8 md:py-12">
				{children}
			</main>
		</div>
	);
}
