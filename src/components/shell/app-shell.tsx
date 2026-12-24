"use client";

import { useCallback, type ReactNode } from "react";
import { ThemeScope } from "@/components/ui/theme-scope";
import { Toaster } from "@/components/ui/toast";
import { themePreference } from "@/lib/theme";
import { AccountGate } from "./account-gate";
import { SignedInFrame } from "./signed-in-frame";
import { ThemeScript } from "./theme-script";
import { useTheme } from "./use-theme";

/** Everything around a signed-in page. It must render as a direct child of `body`. */
export function AppShell({ children }: { children: ReactNode }) {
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
		<ThemeScope ref={holdThemeWhileShown} theme={theme} className="min-h-dvh" suppressHydrationWarning>
			<ThemeScript />
			<AccountGate>
				<SignedInFrame>{children}</SignedInFrame>
			</AccountGate>
			<Toaster />
		</ThemeScope>
	);
}
