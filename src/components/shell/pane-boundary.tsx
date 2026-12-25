"use client";

import { catchError, type ErrorInfo } from "next/error";
import { createContext, useContext, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Heading, Subheading } from "@/components/ui/heading";
import { Notice } from "@/components/ui/notice";
import { errorMessages } from "@/lib/errors";

/**
 * What the frame around a pane does when the pane tries again: it forgets what failed in what the frame
 * reads itself. Nothing where there is no frame.
 */
export const FrameRetryContext = createContext<() => void>(() => {});

/** Why a pane has nothing to show, and the way to try again. */
export function PaneFailure({
	title,
	error,
	retry,
	hasHeadingAbove = false,
	className,
}: {
	title: string;
	error: unknown;
	retry: () => void;
	/** Set when the pane keeps its own heading over the notice. */
	hasHeadingAbove?: boolean;
	className?: string;
}) {
	const Title = hasHeadingAbove ? Subheading : Heading;
	const retryFrame = useContext(FrameRetryContext);

	function tryAgain({ currentTarget }: MouseEvent<HTMLButtonElement>) {
		// The button leaves when the retry works, and the focus would fall to the document.
		currentTarget.closest<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
		retryFrame();
		retry();
	}

	return (
		<div data-slot="pane-failure" className={className}>
			<Notice
				tone="alert"
				title={<Title>{title}</Title>}
				className="max-w-md"
				action={
					<Button variant="secondary" size="small" onClick={tryAgain}>
						Try again
					</Button>
				}
			>
				{errorMessages.describe(error)}
			</Notice>
		</div>
	);
}

function CaughtFailure(
	props: { title: string; hasHeadingAbove?: boolean; className?: string },
	{ error, retry }: ErrorInfo,
) {
	// The admin gate above the panes explains this refusal.
	if (errorMessages.codeOf(error) === "FORBIDDEN") throw error;

	return <PaneFailure {...props} error={error} retry={retry} />;
}

/** Keeps a failure inside its pane, so the rest of the frame stays usable. */
export const PaneBoundary = catchError(CaughtFailure);
