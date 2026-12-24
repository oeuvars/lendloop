import { parseCalendarDate } from "@/components/ui/calendar-date";
import type { DateRange } from "../../../shared/types";
import { SHORT_DATE } from "./constants";

/** A range as a list writes it, for example "12 Jan to 14 Jan". */
export function formatShortRange({ startDate, endDate }: DateRange) {
	const format = new Intl.DateTimeFormat(SHORT_DATE.LOCALE, SHORT_DATE.OPTIONS);
	const start = format.format(parseCalendarDate(startDate));

	return startDate === endDate ? start : `${start} to ${format.format(parseCalendarDate(endDate))}`;
}
