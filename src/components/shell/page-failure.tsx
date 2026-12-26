import type { ReactNode } from "react";
import { LogoBar } from "@/components/ui/logo-bar";
import { PANE_FAILURE } from "./constants";

/** The whole page when nothing else can be shown. `action` is the way to try again. */
export function PageFailure({ action }: { action: ReactNode }) {
	return (
		<>
			<LogoBar />
			<main className="flex flex-col items-start px-4 py-10 md:px-8 md:py-14">
				{/* As wide as "could not load" needs, so the title breaks before it at every size. */}
				<h1 className="max-w-[6em] text-display-1">{PANE_FAILURE.PAGE_TITLE}</h1>
				<p className="mt-6 max-w-[40ch] text-small">Something failed on our side. Try again in a moment.</p>
				<div className="mt-8">{action}</div>
			</main>
		</>
	);
}
