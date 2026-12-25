"use client";

import { Dialog } from "radix-ui";
import { createContext, useCallback, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { APP_NAVIGATION } from "./constants";
import { PhoneMenu } from "./phone-menu";
import { Sidebar } from "./sidebar";
import { SkipLink } from "./skip-link";
import type { NavigationLink } from "./types";
import { useIsWide } from "./use-is-wide";

const DeskFrameContext = createContext<{
	links: NavigationLink[];
	/** The ref of a pane's `main`. It holds the id the skip link leads to while the pane shows. */
	holdMainId: (main: HTMLElement) => () => void;
	/** Tells the menu whether the bar that opens it is raised. */
	setIsMenuRaised: (isRaised: boolean) => void;
} | null>(null);

/** What the frame hands to the panes inside it. */
export function useDeskFrame() {
	const frame = useContext(DeskFrameContext);
	if (!frame) throw new Error("useDeskFrame needs a DeskFrame above it.");

	return frame;
}

/**
 * The frame of a signed-in page: the sidebar from 64rem, the phone menu under it, and one pane as
 * children, a `SplitPane` or a `WidePane`. The pane renders the phone bar and the `main`. Render the
 * frame inside a `ThemeScope` so the menu keeps the theme.
 */
export function DeskFrame({
	links,
	account,
	phoneAccount,
	children,
}: {
	links: NavigationLink[];
	/** The account at the foot of the sidebar. */
	account?: ReactNode;
	/** The account at the foot of the phone menu. */
	phoneAccount?: ReactNode;
	children: ReactNode;
}) {
	const mainId = useId();
	const isWide = useIsWide();
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [isMenuRaised, setIsMenuRaised] = useState(false);
	// A window that turns wide closes the menu, so it does not come back when the window narrows.
	if (isWide && isMenuOpen) setIsMenuOpen(false);

	// Going back is how a person leaves a full screen on a phone.
	useEffect(() => {
		if (!isMenuOpen) return;

		const close = () => setIsMenuOpen(false);
		window.addEventListener("popstate", close);

		return () => window.removeEventListener("popstate", close);
	}, [isMenuOpen]);
	// A route that was left stays in the document, hidden. React detaches its refs then and attaches
	// them again on return, so only the pane on screen has the id.
	const holdMainId = useCallback(
		(main: HTMLElement) => {
			main.id = mainId;

			return () => {
				main.removeAttribute("id");
			};
		},
		[mainId],
	);

	return (
		<Dialog.Root open={isMenuOpen} onOpenChange={setIsMenuOpen}>
			<DeskFrameContext value={{ links, holdMainId, setIsMenuRaised }}>
				<div
					data-slot="desk-frame"
					className="relative flex min-h-dvh flex-col lg:h-dvh lg:flex-row lg:overflow-clip"
				>
					<SkipLink href={`#${mainId}`}>{APP_NAVIGATION.SKIP_LABEL}</SkipLink>
					<Sidebar links={links} account={account} />
					{children}
				</div>
				<PhoneMenu
					links={links}
					account={phoneAccount}
					isRaised={isMenuRaised}
					onFollow={() => setIsMenuOpen(false)}
				/>
			</DeskFrameContext>
		</Dialog.Root>
	);
}
