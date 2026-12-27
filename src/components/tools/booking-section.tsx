"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useRef, useState, type ReactNode } from "react";
import { reportOutcome } from "@/components/loans/report-outcome";
import { useCancellation } from "@/components/loans/use-loan-mutations";
import { useDates } from "@/components/shell/use-dates";
import { countCalendarDays, shiftCalendarDate } from "@/components/ui/calendar-date";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { Notice } from "@/components/ui/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { booking } from "@/lib/booking";
import { REQUEST_DATES } from "@/lib/booking/constants";
import { errorMessages } from "@/lib/errors";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import { APP_ROUTES, ROUTE_QUERY } from "@/lib/routes/constants";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LOAN_POLICY } from "../../../shared/constants";
import type { DateRange, ToolSummary } from "../../../shared/types";
import { CalendarPicture } from "./calendar-picture";
import { REQUEST_WORDS } from "./constants";
import { RequestBar } from "./request-bar";
import { ToolCalendar } from "./tool-calendar";
import { WeekPageButtons } from "./week-page-buttons";

/**
 * A tool's weeks, with what the person can do about them: ask for days, call off the request that
 * waits, or read why they cannot ask.
 */
export function BookingSection({
	tool,
	bookedRanges,
}: {
	tool: ToolSummary;
	/** Undefined while they load. */
	bookedRanges?: DateRange[];
}) {
	const loans = useQuery(api.loans.mine);
	const request = useMutation(api.loans.request);
	const cancel = useCancellation();
	const dates = useDates();
	const searchParams = useSearchParams();
	const titleId = useId();
	const sectionRef = useRef<HTMLElement>(null);
	/** Undefined until the person touches the calendar, so valid days in the address pre-fill it. */
	const [chosenRange, setChosenRange] = useState<DateRange | null | undefined>(undefined);
	const [hasTriedToSend, setHasTriedToSend] = useState(false);
	const [isPending, setIsPending] = useState(false);
	const [refusal, setRefusal] = useState<string | null>(null);
	/** The page of weeks the person turned to. Null until they turn one. */
	const [turnedPage, setTurnedPage] = useState<number | null>(null);
	/** Said to a screen reader when the page turns. */
	const [daysShown, setDaysShown] = useState("");

	const { today } = dates;
	const linkedRange = booking.freeWindow.rangeFromParams(
		searchParams?.get(ROUTE_QUERY.START_DATE) ?? null,
		searchParams?.get(ROUTE_QUERY.END_DATE) ?? null,
	);
	const lender = neighborNames.describe(tool.lender);
	const ownLoans = loans?.filter((loan) => loan.tool.toolId === tool.toolId) ?? [];
	const blocker = loans && booking.blockerFor({ tool, loans });
	const waiting = blocker?.kind === "already-requested" ? blocker : undefined;
	const canAsk = blocker === null;
	const days = booking.daysFor({ today, bookedRanges: bookedRanges ?? [] });
	const isLinkedValid =
		linkedRange !== undefined &&
		bookedRanges !== undefined &&
		linkedRange.startDate <= shiftCalendarDate(today, { days: LOAN_POLICY.MAX_LEAD_DAYS }) &&
		countCalendarDays(linkedRange) <= LOAN_POLICY.MAX_RANGE_DAYS &&
		booking.problemWith({ range: linkedRange, today, bookedRanges }) === null;
	const range = chosenRange !== undefined ? (chosenRange ?? undefined) : isLinkedValid ? linkedRange : undefined;
	const heldDays = booking.heldDays({ loans: ownLoans, today });
	const weeks = booking.weeksFor({ today });
	const page =
		turnedPage ??
		(waiting
			? weeks.pageOf(waiting.dates.startDate)
			: range
				? weeks.pageOf(range.startDate)
				: 0);
	const mondays = weeks.mondaysOn(page);

	const problem = booking.problemWith({ range, today, bookedRanges: bookedRanges ?? [] });
	// Missing dates are only an error once the person has tried to send. Stale ones are at once.
	const isProblemShown = problem !== null && (problem !== "missing" || hasTriedToSend);

	const barsOf = (monday: string) =>
		bookedRanges
			? booking.barsFor({
					monday,
					dates,
					bookedRanges,
					loans: ownLoans,
					range: canAsk ? range : undefined,
				})
			: [];

	const inWords = (ranges: DateRange[]) => ranges.map((stretch) => dates.long(stretch)).join(", ");
	let booked = "Loading the booked days.";
	if (bookedRanges) {
		booked = bookedRanges.length > 0 ? `Booked: ${inWords(bookedRanges)}.` : "No days are booked.";
	}
	const ownDays = waiting ? [...heldDays, waiting.dates] : heldDays;

	function turnTo(next: number) {
		const shown = weeks.daysOn(next);
		setTurnedPage(next);
		setDaysShown(dates.long({ startDate: shown[0], endDate: shown[shown.length - 1] }));
	}

	async function send() {
		setHasTriedToSend(true);
		if (isPending || !range || problem) return;

		setIsPending(true);
		setRefusal(null);
		// Taken now, because the ref is emptied when the person opens something else.
		const section = sectionRef.current;
		try {
			await request({ toolId: tool.toolId, ...range });
			setChosenRange(null);
			setHasTriedToSend(false);
			// The button is gone with the form, and the section says what came of it.
			section?.focus();
			toast.message(`Request sent. ${lender} has been asked.`);
		} catch (error) {
			const reason = errorMessages.describeToBorrower(error);
			// A page the person left has no rectangles, and neither has a section that is gone.
			if (section?.getClientRects().length) setRefusal(reason);
			else toast.error(`The request for ${tool.name} was not sent. ${reason}`);
		}
		setIsPending(false);
	}

	function cancelRequest(loanId: Id<"loans">) {
		// The button goes as soon as the request does.
		sectionRef.current?.focus();
		// The weeks of the request stay in view after it is gone.
		setTurnedPage(page);
		void reportOutcome({
			change: cancel({ loanId }),
			...loanBook.cancellationWords({ status: "requested", lender: tool.lender }),
		});
	}

	function sectionWords(): { title: ReactNode; note?: ReactNode } {
		if (blocker === undefined) {
			return {
				title: (
					<>
						<Skeleton className="my-1.5 h-5 w-72 max-w-full" />
						<span className="sr-only">Loading your requests</span>
					</>
				),
			};
		}
		if (blocker === null) {
			return {
				title: "When do you need it?",
				note: (
					<>
						<span className="pane-narrow:hidden">{REQUEST_DATES.HINT}</span>
						<span className="pane-wide:hidden">{REQUEST_DATES.SHORT_HINT}</span>
					</>
				),
			};
		}

		switch (blocker.kind) {
			case "already-requested": {
				const { title, subtitle } = loanBook.waitingWords(
					{ ...blocker.dates, lender: tool.lender },
					{ dates },
				);

				return { title, note: subtitle };
			}
			case "own-tool":
				return { title: "Booked days", note: "Neighbors can ask for any day that is free." };
			case "too-many-requests":
				return { title: "Booked days" };
		}
	}

	const { title, note } = sectionWords();

	return (
		<>
			<DetailSection
				ref={sectionRef}
				tabIndex={-1}
				title={<span id={titleId}>{title}</span>}
				note={note}
				action={<WeekPageButtons page={page} pageCount={weeks.pageCount} onTurn={turnTo} />}
			>
				{canAsk ? (
					<ToolCalendar
						labelledBy={titleId}
						description={booked}
						weeks={weeks}
						page={page}
						onTurn={turnTo}
						days={days}
						heldDays={heldDays}
						range={range}
						onChoose={(date) => {
							setChosenRange(days.rangeAfter(date, { range }) ?? null);
							setRefusal(null);
						}}
						isAwaitingDays={!bookedRanges}
						dates={dates}
						barsOf={barsOf}
					/>
				) : (
					<CalendarPicture
						label={ownDays.length > 0 ? `${booked} Your days: ${inWords(ownDays)}.` : booked}
						mondays={mondays}
						today={today}
						barsOf={barsOf}
						stateOf={(date) => days.stateOf(date, {})}
					/>
				)}
				<p role="status" className="sr-only">
					{daysShown}
				</p>
				{canAsk && (
					<p className="mt-3 pb-4 text-small text-ink-muted pane-wide:hidden">
						{/* The bar's words say this to a screen reader. */}
						{days.canExtend(range) && <span aria-hidden="true">{REQUEST_WORDS.EXTEND} </span>}
						{REQUEST_WORDS.CANCEL_UNTIL}
					</p>
				)}
				{waiting && (
					<ButtonRow className="mt-6 gap-4">
						<Button type="button" variant="secondary" onClick={() => cancelRequest(waiting.loanId)}>
							Cancel request
						</Button>
						<Button asChild variant="quiet">
							<Link href={APP_ROUTES.REQUESTS}>See my requests</Link>
						</Button>
					</ButtonRow>
				)}
				{blocker?.kind === "own-tool" && (
					<Notice
						title="This is your tool"
						className="mt-6 max-w-md"
						action={
							<Button asChild variant="secondary" size="small">
								<Link href={paths.listing(tool.toolId)}>Go to my listings</Link>
							</Button>
						}
					>
						You manage it from your listings.
					</Notice>
				)}
				{blocker?.kind === "too-many-requests" && (
					<Notice
						title={`You have ${LOAN_POLICY.MAX_OPEN_REQUESTS} requests waiting`}
						className="mt-6 max-w-md"
						action={
							<Button asChild variant="secondary" size="small">
								<Link href={APP_ROUTES.REQUESTS}>See my requests</Link>
							</Button>
						}
					>
						Wait for an answer or cancel one before you ask for another.
					</Notice>
				)}
			</DetailSection>
			{canAsk && (
				<RequestBar
					range={range}
					canExtend={days.canExtend(range)}
					lender={lender}
					problem={isProblemShown ? REQUEST_DATES.PROBLEMS[problem] : undefined}
					refusal={refusal}
					isPending={isPending}
					onSend={send}
					dates={dates}
				/>
			)}
		</>
	);
}
