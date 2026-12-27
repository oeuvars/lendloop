"use client";

import { useState, type ReactNode } from "react";
import { PaneBoundary } from "@/components/shell/pane-boundary";
import { classNames } from "@/components/ui/class-names";
import { TextLink } from "@/components/ui/text-link";
import type { HomeDay } from "@/lib/loans/home/types";
import { HOME_WORDS } from "./constants";
import { DayColumns } from "./day-columns";
import { HomeHead } from "./home-head";
import { NextLoans } from "./next-loans";
import { ownLoanAddress } from "./own-loan-address";
import { RequestCards } from "./request-cards";

/**
 * Home of a person who has something open. `visit` is the number of the visit to the page, and `side` shows
 * the free tools and fails on its own.
 */
export function DayLayout({
	date,
	day,
	visit,
	side,
}: {
	date: string;
	day: HomeDay;
	visit: number;
	side: ReactNode;
}) {
	// Once the line about late tools was shown it keeps its room for the visit, so that nothing under it moves.
	const [kept, setKept] = useState({ visit, lateTools: day.lateTools });
	const isAnotherLine =
		day.lateTools !== null &&
		(day.lateTools.words !== kept.lateTools?.words ||
			day.lateTools.own.loan.loanId !== kept.lateTools.own.loan.loanId);
	if (visit !== kept.visit || isAnotherLine) setKept({ visit, lateTools: day.lateTools });
	const lateLine = kept.lateTools;
	const hasCards = day.cards.length > 0;

	return (
		<DayColumns
			side={
				<PaneBoundary title={HOME_WORDS.FREE_FAILURE} hasHeadingAbove>
					{side}
				</PaneBoundary>
			}
		>
			<HomeHead date={date} headline={day.headline}>
				{lateLine && (
					<p className={classNames("mt-3 wrap-anywhere text-body", !day.lateTools && "invisible")}>
						<TextLink href={ownLoanAddress(lateLine.own)}>{lateLine.words}</TextLink>
					</p>
				)}
			</HomeHead>
			<div className="mt-6 pane-wide:mt-9">
				{hasCards && <RequestCards cards={day.cards} otherRequestCount={day.otherRequestCount} />}
				<NextLoans
					loans={day.nextLoans}
					otherLoanCounts={day.otherLoanCounts}
					className={hasCards ? "mt-9.5" : undefined}
				/>
			</div>
		</DayColumns>
	);
}
