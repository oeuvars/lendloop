import type { StripBar, StripNotes } from "@/components/ui/day-strip/types";
import type { LoanMessage } from "@/components/ui/loan-table/types";
import type { LoanDisplayStatus, ThemeName } from "@/components/ui/types";
import type { DateRange, Neighbor, ToolSummary } from "../../../shared/types";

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

/** One day strip and what it is there to show. */
export interface SampleStrip {
	title: string;
	/** The strip in words. */
	label: string;
	bars: StripBar[];
	notes?: StripNotes;
}

/** An invented loan of the table. */
export interface SampleTableLoan {
	tool: Pick<ToolSummary, "name" | "category" | "photo">;
	borrower: Neighbor & { email: string };
	lender: Neighbor & { email: string };
	range: DateRange;
	status: LoanDisplayStatus;
	/** Zero for a loan that is not late. */
	daysOverdue: number;
	messages: LoanMessage[];
}
