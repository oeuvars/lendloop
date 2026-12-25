"use client";

import { Button } from "@/components/ui/button";
import { LOGO } from "@/components/ui/constants";
import { LogoBar } from "@/components/ui/logo-bar";
import { fontVariables } from "./fonts";
import "./globals.css";

/** Takes the place of the whole document when a public page or the root layout fails. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
	return (
		<html lang="en" className={fontVariables}>
			<body>
				<title>{`Page not loaded | ${LOGO.NAME}`}</title>
				<LogoBar />
				<main className="flex flex-col items-start px-4 py-10 md:px-8 md:py-14">
					<h1 className="text-display-1">
						This page <br />
						did not load
					</h1>
					<p className="mt-6 max-w-[40ch] text-small">Something failed on our side. Try again in a moment.</p>
					<Button className="mt-8" onClick={() => retry()}>
						Try again
					</Button>
				</main>
			</body>
		</html>
	);
}
