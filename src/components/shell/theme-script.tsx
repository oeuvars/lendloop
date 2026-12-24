"use client";

import { THEME_SCRIPT } from "@/lib/theme/constants";

/** Sets the stored theme on the surrounding element before the first paint. */
export function ThemeScript() {
	return (
		<script
			// React warns about a script it renders in the browser, where it would not run anyway.
			type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
			suppressHydrationWarning
			dangerouslySetInnerHTML={{ __html: THEME_SCRIPT.SOURCE }}
		/>
	);
}
