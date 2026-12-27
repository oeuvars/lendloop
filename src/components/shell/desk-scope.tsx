"use client";

import { useCallback, type ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { TOAST } from "@/components/ui/constants";
import { ThemeScope } from "@/components/ui/theme-scope";
import { Toaster } from "@/components/ui/toast";
import { themePreference } from "@/lib/theme";
import { ThemeScript } from "./theme-script";
import { useTheme } from "./use-theme";

/**
 * The theme, the type sizes, the volt buttons and the toasts of the signed-in frame. It must render as a
 * direct child of `body`.
 */
export function DeskScope({ children }: { children: ReactNode }) {
	const theme = useTheme();
	// A route that was left stays in the document, hidden. `:root` would still take its theme, so the
	// scope gives it up while hidden. React detaches refs then and attaches them again on return.
	const holdThemeWhileShown = useCallback((scope: HTMLDivElement) => {
		scope.dataset.theme = themePreference.current();

		return () => {
			delete scope.dataset.theme;
		};
	}, []);

	return (
		<ThemeScope
			ref={holdThemeWhileShown}
			theme={theme}
			className={classNames(
				"desk-type volt-buttons min-h-dvh",
				// Toasts stand inside the raised pane that shows. From `lg` that is right of the sidebar, and
				// of the list where the pane has one. Only the `main` on screen has an id.
				"[--toast-left:1.5rem] lg:[--toast-left:calc(var(--spacing-sidebar)_+_2.5rem)]",
				"lg:has-[main[id][data-slot=split-pane]]:[--toast-left:calc(var(--spacing-sidebar)_+_var(--spacing-list)_+_2.5rem)]",
			)}
			suppressHydrationWarning
		>
			<ThemeScript />
			{children}
			<Toaster offset={{ left: "var(--toast-left)", bottom: TOAST.OFFSET_PX }} />
		</ThemeScope>
	);
}
