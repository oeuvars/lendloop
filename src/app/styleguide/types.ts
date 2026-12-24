import type { LoanDisplayStatus, ThemeName } from "@/components/ui/types";
import type { DateRange, ToolCategory } from "../../../shared/types";

/** A theme the style guide shows a specimen in. */
export type SpecimenTheme = Exclude<ThemeName, "system">;

/** One section of the style guide. */
export interface GuideSection {
	id: string;
	title: string;
}

/** A color token with its value in each theme. */
export interface PaletteToken {
	token: string;
	role: string;
	light: string;
	dark: string;
	/** The token this one is set on as text, when it is not the ground. */
	on?: string;
}

/** An invented loan, shaped like the ones the request lists show. */
export interface SampleLoan extends DateRange {
	tool: string;
	category: ToolCategory;
	/** The other party, as first name and last initial. */
	person: string;
	status: LoanDisplayStatus;
	email?: string;
	daysLate?: number;
	canCancel?: boolean;
	activity: readonly string[];
}

/** Whether a list shows the caller's requests or the requests for the caller's tools. */
export type LoanSide = "incoming" | "mine";
