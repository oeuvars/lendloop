"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { Field } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { LOAN_POLICY } from "../../../shared/constants";
import type { DateRange } from "../../../shared/types";
import { SAMPLE_BOOKINGS, SAMPLE_CLOCK } from "./constants";
import { pause } from "./pause";
import type { SpecimenTheme } from "./types";

/** The form that asks to borrow a tool. */
export function RequestForm({ toasterId }: { toasterId: SpecimenTheme }) {
	const [range, setRange] = useState<DateRange>();
	const [hasTriedToSend, setHasTriedToSend] = useState(false);
	const [isPending, setIsPending] = useState(false);

	async function send(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		setHasTriedToSend(true);
		if (isPending || !range) return;

		setIsPending(true);
		await pause();
		setIsPending(false);
		setHasTriedToSend(false);
		setRange(undefined);
		toast.message("Request sent. Asha K. gets an email.", { toasterId });
	}

	return (
		<form noValidate onSubmit={send} className="flex flex-col items-start gap-5">
			<Field
				label="Dates"
				hint={`Up to ${LOAN_POLICY.MAX_RANGE_DAYS} days, starting within the next ${LOAN_POLICY.MAX_LEAD_DAYS} days.`}
				error={hasTriedToSend && !range ? "Choose your dates." : undefined}
				className="w-full"
			>
				<DateRangeCalendar
					range={range}
					onRangeChange={setRange}
					today={SAMPLE_CLOCK.TODAY}
					bookedRanges={[...SAMPLE_BOOKINGS.RANGES]}
					maximumDays={LOAN_POLICY.MAX_RANGE_DAYS}
					bookingWindowDays={LOAN_POLICY.MAX_LEAD_DAYS}
				/>
			</Field>
			<Button type="submit" isPending={isPending} hasArrow>
				Send request
			</Button>
		</form>
	);
}
