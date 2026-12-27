"use client";

import { useId, useState, type ComponentProps } from "react";
import { neighborNames } from "@/lib/neighbors";
import type { Neighbor, ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { ChevronDownGlyph } from "../glyphs";
import { StatusText } from "../status-text";
import { ToolDisc } from "../tool/tool-disc";
import type { StatusTone } from "../types";
import { LOAN_TABLE } from "./constants";
import type { LoanMessage } from "./types";

/** The borrower or the lender: the name over the address, with the column's word where it is stacked. */
function Party({
	term,
	person,
	className,
}: {
	term: string;
	person: Neighbor & { email: string };
	className: string;
}) {
	return (
		<div
			role="cell"
			className={classNames(
				"min-w-0 @max-[56rem]/pane:col-span-full @max-[56rem]/pane:grid @max-[56rem]/pane:grid-cols-[4.5rem_minmax(0,1fr)] @max-[56rem]/pane:items-baseline @max-[56rem]/pane:gap-x-3 @min-[56rem]/pane:pt-px",
				className,
			)}
		>
			{/* The column's title already says this to a screen reader. */}
			<span aria-hidden="true" className="text-small text-ink-muted @min-[56rem]/pane:hidden">
				{term}
			</span>
			<div className="min-w-0 wrap-anywhere">
				<div className="@min-[56rem]/pane:truncate">{neighborNames.describe(person)}</div>
				<a
					href={`mailto:${person.email}`}
					className="block w-fit max-w-full text-small text-ink-muted underline decoration-rule decoration-1 underline-offset-3 hover:decoration-current pointer-coarse:-my-3 pointer-coarse:py-3 @min-[56rem]/pane:truncate"
				>
					{person.email}
				</a>
			</div>
		</div>
	);
}

/**
 * One loan of a `LoanTable`. `messages` come newest first. The last one shows, and a button opens the
 * ones before it.
 */
export function LoanLine({
	tool,
	borrower,
	lender,
	dates,
	status,
	tone = "normal",
	messages,
	className,
	...props
}: Omit<ComponentProps<"div">, "children" | "role"> & {
	tool: Pick<ToolSummary, "name" | "category" | "photo">;
	borrower: Neighbor & { email: string };
	lender: Neighbor & { email: string };
	/** The days, already written out. */
	dates: string;
	/** The status in words. */
	status: string;
	tone?: StatusTone;
	messages: LoanMessage[];
}) {
	const earlierId = useId();
	const [isExpanded, setIsExpanded] = useState(false);
	const [latest, ...earlier] = messages;

	return (
		<div
			data-slot="loan-line"
			role="row"
			className={classNames(
				"border-b py-2.25 @max-[56rem]/pane:relative @max-[56rem]/pane:grid @max-[56rem]/pane:grid-cols-[minmax(0,1fr)_auto] @max-[56rem]/pane:content-start @max-[56rem]/pane:items-baseline @max-[56rem]/pane:gap-x-3 @max-[56rem]/pane:py-3 @max-[56rem]/pane:pl-13 @min-[56rem]/pane:col-span-full @min-[56rem]/pane:grid @min-[56rem]/pane:min-h-16.25 @min-[56rem]/pane:grid-cols-subgrid @min-[56rem]/pane:items-start",
				className,
			)}
			{...props}
		>
			<div role="cell" className="flex min-w-0 items-center gap-3 @min-[56rem]/pane:min-h-11.5">
				{/* Stacked, the disc hangs in the margin beside the name and the dates. */}
				<ToolDisc
					tool={tool}
					className="@max-[56rem]/pane:absolute @max-[56rem]/pane:top-3 @max-[56rem]/pane:left-0"
				/>
				<span className="min-w-0 wrap-anywhere @min-[56rem]/pane:truncate">{tool.name}</span>
			</div>
			<Party
				term={LOAN_TABLE.BORROWER}
				person={borrower}
				className="@max-[56rem]/pane:row-start-3 @max-[56rem]/pane:mt-3"
			/>
			<Party
				term={LOAN_TABLE.LENDER}
				person={lender}
				className="@max-[56rem]/pane:row-start-4 @max-[56rem]/pane:mt-2"
			/>
			<div
				role="cell"
				className="text-data @max-[56rem]/pane:col-span-full @max-[56rem]/pane:row-start-2 @min-[56rem]/pane:pt-3.5"
			>
				{dates}
			</div>
			<div
				role="cell"
				className="text-data @max-[56rem]/pane:col-start-2 @max-[56rem]/pane:row-start-1 @max-[56rem]/pane:justify-self-end @min-[56rem]/pane:pt-3.5"
			>
				<StatusText tone={tone}>{status}</StatusText>
			</div>
			<div
				role="cell"
				className="flex min-w-0 items-start gap-3 text-small text-ink-muted @max-[56rem]/pane:col-span-full @max-[56rem]/pane:row-start-5 @max-[56rem]/pane:mt-3 @min-[56rem]/pane:pt-3 max-[22.5rem]:gap-1.5"
			>
				<div className="min-w-0 grow wrap-break-word">
					<p className={classNames(latest?.isFailed && "text-signal")}>
						{latest?.sentence ?? LOAN_TABLE.NO_MESSAGES}
					</p>
					{earlier.length > 0 && (
						<div
							aria-hidden={!isExpanded}
							className={classNames(
								"grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-(--ease-ui) motion-reduce:transition-[opacity,visibility] motion-reduce:duration-150",
								isExpanded ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0",
							)}
						>
							<ul id={earlierId} className="overflow-hidden">
								{earlier.map(({ id, sentence, isFailed }) => (
									<li key={id} className={classNames(isFailed && "text-signal")}>
										{sentence}
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
				{/* Its place is kept without a button, so that the words of every line wrap alike. */}
				<span className="flex w-4 shrink-0 justify-end">
					{earlier.length > 0 && (
						<button
							type="button"
							// Names the loan, because every line has such a button.
							aria-label={`${LOAN_TABLE.EARLIER_MESSAGES}, ${tool.name}, ${neighborNames.describe(borrower)}, ${dates}`}
							aria-expanded={isExpanded}
							aria-controls={earlierId}
							onClick={() => setIsExpanded(!isExpanded)}
							// 16px to look at, 44px to touch.
							className="relative mt-0.75 flex size-4 cursor-pointer items-center justify-center text-ink transition-[scale,opacity] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:opacity-75 motion-safe:active:scale-[0.96] motion-reduce:transition-opacity pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5"
						>
							<ChevronDownGlyph
								className={classNames(
									"motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--ease-ui)",
									isExpanded && "rotate-180",
								)}
							/>
						</button>
					)}
				</span>
			</div>
		</div>
	);
}
