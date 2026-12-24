"use client";

import { createContext, useContext, useState, type ComponentProps } from "react";
import { classNames } from "./class-names";
import type { ThemeName } from "./types";

const ThemePortalContext = createContext<HTMLElement | null>(null);

/**
 * The element Radix portals should render into so they keep the scope's theme. Pass it as
 * `container`. Null outside a scope and on the first render, which Radix treats as `body`.
 */
export function useThemePortal() {
	return useContext(ThemePortalContext);
}

/** Paints a theme's ground and ink over everything inside it. */
export function ThemeScope({
	theme,
	className,
	children,
	...props
}: ComponentProps<"div"> & { theme: ThemeName }) {
	const [portal, setPortal] = useState<HTMLDivElement | null>(null);

	return (
		<div
			data-slot="theme-scope"
			data-theme={theme}
			className={classNames("bg-linear-to-b from-ground to-ground-deep text-ink", className)}
			{...props}
		>
			<ThemePortalContext value={portal}>{children}</ThemePortalContext>
			{/* No box of its own, so it adds no flex or grid gap and overlays stack as if it were absent. */}
			<div data-slot="theme-portal" ref={setPortal} className="contents" />
		</div>
	);
}
