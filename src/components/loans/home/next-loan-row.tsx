"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { classNames } from "@/components/ui/class-names";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import { loanDates } from "@/lib/dates";
import type { NextLoan } from "@/lib/loans/home/types";
import { useLoanActions } from "../loan-actions";
import { HOME_WORDS } from "./constants";
import { ownLoanAddress } from "./own-loan-address";

/**
 * One loan under "Next": its day, its tool, what happens, and the one thing to do about it. The words are
 * the link of the whole row, and the button lies above it.
 */
export function NextLoanRow({ row }: { row: NextLoan }) {
	const { own, date, dayNote, words, lateness, end } = row;
	const { markReturned } = useLoanActions();
	const id = useId();
	const wordsId = `${id}-words`;
	const actionId = `${id}-action`;
	const dayOfMonth = Number(date.slice(8));
	const isLate = lateness !== null;
	const isClosed = own.loan.status !== "requested" && own.loan.status !== "approved";
	const buttonWords =
		end?.kind === "return" ? HOME_WORDS.MARK_RETURNED : end?.kind === "email" ? `Email ${end.firstName}` : null;
	// A button that turns into words leaves its place behind.
	const [hadButtonWords, setHadButtonWords] = useState(buttonWords);
	if (buttonWords && buttonWords !== hadButtonWords) setHadButtonWords(buttonWords);

	const remark = (
		// What became of a loan is a fact of its own. Any other remark only adds to the words.
		<p className={classNames("text-data-small", !isClosed && "text-ink-muted")}>
			{end?.kind === "remark" ? end.words : null}
		</p>
	);

	return (
		<li
			data-slot="next-loan"
			data-loan-id={own.loan.loanId}
			className="relative grid min-h-18 grid-cols-[3rem_3.5rem_minmax(0,1fr)] content-center items-center border-t py-3 transition-[background-color] duration-100 ease-out hover:bg-(--lift,var(--surface))/55 pane-wide:grid-cols-[5.75rem_3.5rem_minmax(0,1fr)_auto] pane-wide:py-2"
		>
			<p
				aria-hidden="true"
				className={classNames("pane-wide:flex pane-wide:items-baseline pane-wide:gap-1.5", isLate && "text-signal")}
			>
				<span className="block text-title tabular-nums">{dayOfMonth}</span>
				<span className={classNames("block text-data-small", !isLate && "text-ink-muted")}>{dayNote}</span>
			</p>
			<span className="sr-only">
				{`${loanDates.weekday(date)} ${dayOfMonth} ${loanDates.month(date)}`}
			</span>
			<ToolDisc tool={own.loan.tool} aria-hidden="true" />
			{/*
			 * A narrow row puts a button in a line of its own, beside which the day and the disc stay level with
			 * the words. A remark that never was a button follows the words directly.
			 */}
			<div className={hadButtonWords ? "contents" : "min-w-0 pane-wide:contents"}>
				<p className="min-w-0 text-balance wrap-anywhere">
					<Link
						data-slot="next-loan-link"
						id={wordsId}
						href={ownLoanAddress(own)}
						className="text-heading font-normal underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink"
					>
						{words}
					</Link>
					{lateness && <span className="block text-data-small text-signal">{lateness}</span>}
				</p>
				{end && (
					<div
						className={classNames(
							"col-start-3 flex min-w-0 items-center pane-wide:col-start-4 pane-wide:mt-0 pane-wide:justify-end pane-wide:pl-4",
							hadButtonWords ? "mt-2" : "mt-1",
						)}
					>
						{end.kind === "return" && (
							<Button
								type="button"
								variant="secondary"
								size="small"
								id={actionId}
								aria-labelledby={`${actionId} ${wordsId}`}
								className="z-1 min-w-0 wrap-anywhere"
								onClick={() => markReturned(end.loan)}
							>
								{HOME_WORDS.MARK_RETURNED}
							</Button>
						)}
						{end.kind === "email" && (
							<Button asChild variant="secondary" size="small" className="z-1 min-w-0 wrap-anywhere">
								<a id={actionId} href={`mailto:${end.address}`} aria-labelledby={`${actionId} ${wordsId}`}>
									{`Email ${end.firstName}`}
								</a>
							</Button>
						)}
						{end.kind === "remark" &&
							(hadButtonWords ? (
								// As large as the button was and above the link of the row, so that a second click on the
								// button does not open the loan.
								<span className="relative z-1 grid min-w-0 items-center justify-items-start *:[grid-area:1/1] pane-wide:justify-items-end pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-[7px]">
									<Button
										type="button"
										variant="secondary"
										size="small"
										tabIndex={-1}
										className="invisible min-w-0 wrap-anywhere"
									>
										{hadButtonWords}
									</Button>
									<span className="motion-safe:animate-[ui-rise_200ms_var(--ease-ui)_both] motion-reduce:animate-[ui-fade-in_150ms_ease-out_both]">
										{remark}
									</span>
								</span>
							) : (
								remark
							))}
					</div>
				)}
			</div>
		</li>
	);
}
