"use client";

import { useId, type ComponentProps } from "react";
import { useDates } from "@/components/shell/use-dates";
import { classNames } from "@/components/ui/class-names";
import { Heading } from "@/components/ui/heading";
import { healthReport } from "@/lib/automation-health";
import type { WorkflowFailure } from "../../../../shared/types";
import { AUTOMATION_SCREEN } from "./constants";

/** The errors the workflows reported lately, in the order they arrive. */
export function RecentFailures({
	failures,
	className,
	...props
}: ComponentProps<"section"> & { failures: WorkflowFailure[] }) {
	const titleId = useId();
	const dates = useDates();

	return (
		<section aria-labelledby={titleId} className={classNames("min-w-0", className)} {...props}>
			<Heading id={titleId} className="text-title">
				{AUTOMATION_SCREEN.FAILURES_TITLE}
			</Heading>
			{failures.length === 0 ? (
				<p className="mt-5.5 text-small text-ink-muted">No workflow has failed recently.</p>
			) : (
				<ul className="mt-1.5">
					{failures.map((failure) => (
						<li
							key={failure.failureId}
							className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 border-b py-3.5 @min-[64rem]/pane:grid-cols-[minmax(0,1fr)_6.5rem] @min-[64rem]/pane:gap-x-6"
						>
							<p className="wrap-anywhere">{failure.message}</p>
							<time
								dateTime={new Date(failure.occurredAt).toISOString()}
								className="text-right text-small text-ink-muted"
							>
								{dates.age(failure.occurredAt)}
							</time>
							<p className="text-small text-ink-muted wrap-anywhere">
								{healthReport.describeFailure(failure)}
							</p>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
