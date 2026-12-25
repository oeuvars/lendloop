"use client";

import { PageFailure } from "@/components/shell/page-failure";
import { Button } from "@/components/ui/button";
import { LOGO } from "@/components/ui/constants";
import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * Takes the place of the whole document when a public page or the root layout fails to render. A server
 * that fails before it can render sends `src/pages/500.tsx`.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
	return (
		<html lang="en" className={fontVariables}>
			<body>
				<title>{`Page not loaded | ${LOGO.NAME}`}</title>
				<PageFailure action={<Button onClick={() => retry()}>Try again</Button>} />
			</body>
		</html>
	);
}
