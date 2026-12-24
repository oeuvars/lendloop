"use client";

import { useMutation } from "convex/react";
import { useState, type SubmitEvent } from "react";
import { useToday } from "@/components/shell/use-now";
import { Button } from "@/components/ui/button";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { toast } from "@/components/ui/toast";
import { booking } from "@/lib/booking";
import { REQUEST_DATES } from "@/lib/booking/constants";
import { errorMessages } from "@/lib/errors";
import { neighborNames } from "@/lib/neighbors";
import { api } from "../../../convex/_generated/api";
import { LOAN_POLICY } from "../../../shared/constants";
import type { DateRange, ToolDetail } from "../../../shared/types";

/** Asks to borrow a tool for a range of dates. */
export function RequestForm({ tool, onSent }: { tool: ToolDetail; onSent: () => void }) {
	const request = useMutation(api.loans.request);
	const today = useToday();
	const [range, setRange] = useState<DateRange>();
	const [hasTriedToSend, setHasTriedToSend] = useState(false);
	const [isPending, setIsPending] = useState(false);
	const [refusal, setRefusal] = useState<string | null>(null);

	const problem = booking.problemWith({ range, today, bookedRanges: tool.bookedRanges });
	// Missing dates are only an error once the person has tried to send. Stale ones are at once.
	const isProblemShown = problem !== null && (problem !== "missing" || hasTriedToSend);

	async function send(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		setHasTriedToSend(true);
		if (isPending || !range || problem) return;

		setIsPending(true);
		setRefusal(null);
		try {
			await request({ toolId: tool.toolId, ...range });
			toast.message(`Request sent. ${neighborNames.describe(tool.lender)} has been asked.`);
			onSent();
		} catch (error) {
			setRefusal(errorMessages.describeToBorrower(error));
		}
		setIsPending(false);
	}

	return (
		<form noValidate onSubmit={send} className="flex flex-col items-start gap-5">
			<Field
				label="Dates"
				hint={REQUEST_DATES.HINT}
				error={isProblemShown ? REQUEST_DATES.PROBLEMS[problem] : undefined}
				className="w-full"
			>
				<DateRangeCalendar
					range={range}
					onRangeChange={(chosen) => {
						setRange(chosen);
						setRefusal(null);
					}}
					today={today}
					bookedRanges={tool.bookedRanges}
					maximumDays={LOAN_POLICY.MAX_RANGE_DAYS}
					bookingWindowDays={LOAN_POLICY.MAX_LEAD_DAYS}
				/>
			</Field>
			{/* Booked dates that arrive with a refusal are already explained on the field. */}
			{refusal && !isProblemShown && (
				<Notice tone="alert" title="Your request was not sent">
					{refusal}
				</Notice>
			)}
			<Button type="submit" isPending={isPending} hasArrow>
				Request to borrow
			</Button>
		</form>
	);
}
