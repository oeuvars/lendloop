"use client";

import type { ReactNode } from "react";

/** Keeps the app links inside a specimen from leaving the page, and reports where they led. */
export function LinkGuard({ onFollow, children }: { onFollow?: (href: string) => void; children: ReactNode }) {
	return (
		<div
			// Capture runs before `next/link`, which does nothing once the default is prevented.
			onClickCapture={(event) => {
				const href = (event.target as Element).closest('a[href^="/"]')?.getAttribute("href");
				if (!href) return;
				event.preventDefault();
				onFollow?.(href);
			}}
		>
			{children}
		</div>
	);
}
