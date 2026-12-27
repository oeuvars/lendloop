import { shiftCalendarDate } from "@/components/ui/calendar-date";
import type { StatusTone } from "@/components/ui/types";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { TOOL } from "../../../shared/constants";
import type { DateRange, ToolCondition, ToolPhoto, ToolSummary } from "../../../shared/types";
import type { GuideSection, PaletteToken, SampleStrip, SampleTableLoan, SpecimenTheme } from "./types";

/**
 * The fixed day every sample date counts from, so the page renders the same on any day.
 */
export const SAMPLE_CLOCK = {
	/** A Monday. */
	TODAY: "2027-01-11",

	/** Noon of that day in the community, for what takes a moment. */
	NOW: Date.parse("2027-01-11T12:00:00+05:30"),
} as const;

function daysFromToday(days: number) {
	return shiftCalendarDate(SAMPLE_CLOCK.TODAY, { days });
}

/** A picture drawn here as SVG, in place of a photo. Its square one is the middle of it. */
function samplePhoto({
	width,
	height,
	wall,
	bench,
}: {
	width: number;
	height: number;
	wall: string;
	bench: string;
}): ToolPhoto {
	const edge = Math.min(width, height);
	const address = (viewBox: string, size: string) =>
		`data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="${viewBox}">` +
				`<rect width="${width}" height="${height}" fill="${wall}"/>` +
				`<rect y="${height * 0.68}" width="${width}" height="${height * 0.32}" fill="${bench}"/>` +
				`<rect x="${width / 2 - edge * 0.34}" y="${height * 0.55}" width="${edge * 0.68}" height="${edge * 0.16}" rx="${edge * 0.05}" fill="#d9822b"/>` +
				`<circle cx="${width / 2 + edge * 0.2}" cy="${height * 0.55}" r="${edge * 0.11}" fill="#2f3236"/>` +
				`</svg>`,
		)}`;

	return {
		large: address(`0 0 ${width} ${height}`, `width="${width}" height="${height}"`),
		small: address(`${(width - edge) / 2} ${(height - edge) / 2} ${edge} ${edge}`, 'width="256" height="256"'),
		width,
		height,
	};
}

/**
 * Pictures in place of a lender's photos, one of each shape. A white wall and a dark bench show what the
 * hairline is for.
 */
export const SAMPLE_PHOTOS = {
	/** Wider than high, against a white wall, which would melt into the light sheet. */
	WIDE: samplePhoto({ width: 1200, height: 800, wall: "#ffffff", bench: "#8b7357" }),

	/** Square, on a grey wall. */
	SQUARE: samplePhoto({ width: 1200, height: 1200, wall: "#c4c8cc", bench: "#5c4b3a" }),

	/** Higher than wide, in a dark shed, which would melt into the dark sheet. */
	TALL: samplePhoto({ width: 900, height: 1200, wall: "#1b1e22", bench: "#101215" }),
} as const;

/**
 * Tools with a photo.
 */
export const SAMPLE_PHOTO_TOOLS = {
	/** One of each shape. The last has a name that takes more than one line. */
	EVERY_SHAPE: [
		{ name: "Hedge trimmer", category: "garden", photo: SAMPLE_PHOTOS.WIDE },
		{ name: "Belt sander", category: "power-tools", photo: SAMPLE_PHOTOS.SQUARE },
		{ name: "Extension ladder with a rather long name", category: "other", photo: SAMPLE_PHOTOS.TALL },
	] satisfies Pick<ToolSummary, "name" | "category" | "photo">[],
} as const;

/**
 * How the specimens pretend to talk to a server.
 */
export const SIMULATION = {
	/** How long a pretend request takes (in milliseconds). */
	DELAY_MS: 900,

	/** How many rows a pretend list shows at first, and how many more each press brings. */
	ROWS_PER_PRESS: 3,
} as const;

/**
 * How specimens are shown.
 */
export const SPECIMEN = {
	/** Light first, so it sits on the left. */
	THEMES: ["light", "dark"] satisfies SpecimenTheme[],
} as const;

/**
 * The sections of the style guide, in page order.
 */
export const SECTIONS = {
	/** Color tokens. */
	PALETTE: { id: "palette", title: "Palette" },
	/** The type scale. */
	TYPE: { id: "type", title: "Type scale" },
	/** The logo, registration marks, barcode, volt blocks, and icons. */
	MARKS: { id: "marks", title: "Marks" },
	/** What stands for a tool and for a person. */
	TOOLS: { id: "tools", title: "Tools and people" },
	/** Every button variant and state. */
	BUTTONS: { id: "buttons", title: "Buttons" },
	/** Statuses and counts. */
	STATUS: { id: "status", title: "Status and counts" },
	/** The list pane. */
	LIST: { id: "list", title: "The list" },
	/** Day strips and weeks. */
	DAYS: { id: "days", title: "Days" },
	/** The pieces of the opened pane. */
	OPENED: { id: "opened", title: "The opened thing" },
	/** The pictured tools in the opened pane. */
	PICTURES: { id: "pictures", title: "Tool pictures" },
	/** A lender's photo in every place, and the field that takes it. */
	PHOTOS: { id: "photos", title: "Photos" },
	/** Fields and the listing form. */
	FORMS: { id: "forms", title: "Forms" },
	/** Menus and filter chips. */
	MENUS: { id: "menus", title: "Menus and chips" },
	/** The table of every loan. */
	TABLE: { id: "table", title: "Loans table" },
	/** Notices, failures, loading, toasts, and confirmations. */
	MESSAGES: { id: "messages", title: "Messages" },
	/** What the public pages are made of. */
	PUBLIC: { id: "public", title: "Public pages" },
} as const satisfies Record<string, GuideSection>;

/**
 * The palette as `globals.css` defines it, repeated here to print values and contrast.
 */
export const PALETTE = {
	/** Tokens in the order the design lists them. */
	TOKENS: [
		{ token: "ground", role: "Page", light: "#e6e8eb", dark: "#101215" },
		{ token: "ground-deep", role: "Far end of the page", light: "#c9ced5", dark: "#0a0b0d" },
		{ token: "surface", role: "Fields, dialogs, menus, calendar", light: "#f0f2f4", dark: "#1a1d21" },
		{ token: "surface-raised", role: "Highlighted item and hover", light: "#fafbfc", dark: "#25292e" },
		{ token: "ink", role: "Text and strong rules", light: "#000000", dark: "#eceef1" },
		{ token: "ink-muted", role: "Secondary text", light: "#4d5158", dark: "#aab0b9" },
		{ token: "rule", role: "Dividers between rows", light: "rgb(0 0 0 / 0.18)", dark: "rgb(255 255 255 / 0.16)" },
		{
			token: "volt",
			role: "Filled button, opened row, switch that is on, block behind text",
			light: "#ff7a29",
			dark: "#ff7a29",
		},
		{ token: "on-volt", role: "Text on volt", light: "#fff8ec", dark: "#fff8ec", on: "volt" },
		{ token: "action", role: "Public button, chosen chip, loan that is out", light: "#000000", dark: "#eceef1" },
		{ token: "on-action", role: "Text on action", light: "#ffffff", dark: "#000000", on: "action" },
		{ token: "signal", role: "Error text and destructive outline", light: "#b3121d", dark: "#ff7a70" },
		{ token: "signal-fill", role: "Confirming destructive button", light: "#b3121d", dark: "#b3121d" },
		{ token: "on-signal", role: "Destructive button label", light: "#ffffff", dark: "#ffffff", on: "signal-fill" },
		{ token: "scrim", role: "Dims the page behind a dialog", light: "rgb(0 0 0 / 0.4)", dark: "rgb(0 0 0 / 0.6)" },
	] satisfies PaletteToken[],
} as const;

/**
 * The WCAG 2 contrast formula.
 */
export const LUMINANCE = {
	/** Weights of the red, green, and blue channels. */
	WEIGHTS: [0.2126, 0.7152, 0.0722],
	/** Channel value under which the curve is a straight line. */
	LINEAR_LIMIT: 0.04045,
	/** Divisor of the straight part. */
	LINEAR_DIVISOR: 12.92,
	/** Offset of the curved part. */
	CURVE_OFFSET: 0.055,
	/** Exponent of the curved part. */
	CURVE_EXPONENT: 2.4,
	/** Light added to both sides of the ratio. */
	FLARE: 0.05,
} as const;

/**
 * One line of real copy for every step of the type scale.
 */
export const TYPE_SCALE = {
	/** Largest first. Each `className` is written whole so Tailwind finds it. */
	STEPS: [
		{
			className: "text-display-1",
			size: "6rem in the app (4.25rem at 1800px+, 3.75rem at 2240px+), smaller in a window under 560px. On public pages clamp(2.75rem, 1.35rem + 5.2vw, var(--display-1-max))",
			copy: "Borrow what you need.",
		},
		{
			className: "text-display-2",
			size: "4rem in the app (3.25rem at 1800px+, 2.75rem at 2240px+), smaller in a window under 390px. On public pages clamp(2.25rem, 1.5rem + 2.9vw, var(--display-2-max))",
			copy: "Lend what you don’t.",
		},
		{ className: "text-title", size: "1.75rem", copy: "Cordless drill" },
		{ className: "text-heading", size: "1.25rem", copy: "You have no requests" },
		{ className: "text-body", size: "1rem", copy: "Pick your dates and the lender approves or declines." },
		{ className: "text-small", size: "0.875rem", copy: "Asha K. has not answered yet." },
		{ className: "text-data", size: "0.875rem", copy: "12 Jan to 14 Jan" },
		{ className: "text-data-small", size: "0.8125rem", copy: "Trusted Lender" },
	],
} as const;

/**
 * Button variants with a label each would carry.
 */
export const BUTTON_SPECIMENS = {
	/** Every variant. */
	VARIANTS: [
		{ variant: "primary", label: "Send request" },
		{ variant: "secondary", label: "Cancel request" },
		{ variant: "destructive", label: "Remove listing" },
		{ variant: "destructive-solid", label: "Remove listing" },
		{ variant: "quiet", label: "Show activity" },
	],
} as const;

/**
 * What the status specimens go through.
 */
export const STATUS_SPECIMENS = {
	/** Every tone a status can take. */
	TONES: ["normal", "pending", "alert"] satisfies StatusTone[],
} as const;

/**
 * How tool conditions read on screen.
 */
export const CONDITION_DISPLAY = {
	/** Name of each condition. */
	NAMES: {
		new: "New",
		good: "Good",
		fair: "Fair",
		worn: "Worn",
	} satisfies Record<ToolCondition, string>,
} as const;

/**
 * Tools the specimens are about.
 */
export const SAMPLE_TOOLS = {
	/** The first five tools of `TOOL_RENDERS.TOOLS`, each with a picture. */
	PICTURED: [
		{ name: "Cordless drill", category: "power-tools", photo: null },
		{ name: "Orbital sander", category: "power-tools", photo: null },
		{ name: "Socket set", category: "hand-tools", photo: null },
		{ name: "Tape measure", category: "hand-tools", photo: null },
		{ name: "Work torch", category: "other", photo: null },
	] satisfies Pick<ToolSummary, "name" | "category" | "photo">[],

	/** Three without one, drawn by category. No render has these names, so keep listed tools out of here. */
	DRAWN: [
		{ name: "Combination ladder", category: "other", photo: null },
		{ name: "Hand mixer", category: "kitchen", photo: null },
		{ name: "Camp bed", category: "camping", photo: null },
	] satisfies Pick<ToolSummary, "name" | "category" | "photo">[],
} as const;

/**
 * Days of the rows in the list specimens and of the booked days in the week.
 */
export const SAMPLE_RANGES = {
	/** A request for the days ahead. */
	ASKED: { startDate: daysFromToday(3), endDate: daysFromToday(5) } satisfies DateRange,

	/** A loan that is out. */
	OUT: { startDate: daysFromToday(-2), endDate: daysFromToday(3) } satisfies DateRange,

	/** A request that reaches into the next month. */
	ACROSS_MONTHS: { startDate: daysFromToday(18), endDate: daysFromToday(21) } satisfies DateRange,

	/** The days that can be chosen in the weeks of buttons. */
	OPEN: { startDate: daysFromToday(0), endDate: daysFromToday(17) } satisfies DateRange,

	/** Days among them that another neighbor already has. */
	BOOKED: { startDate: daysFromToday(8), endDate: daysFromToday(10) } satisfies DateRange,
} as const;

/**
 * The day strips, one for each thing a strip has to draw, in the order they are shown.
 */
export const SAMPLE_STRIPS = {
	/** One bar of each look, over fourteen days. */
	EVERY_STATE: {
		title: "Every state of a bar, over fourteen days",
		label:
			"Ravi M. had the tool from 8 to 10 January and is 1 day late. Meera S. has it on 12 and 13 January. 14 and 15 January are waiting. 16 and 17 January are booked. Tom H. asks for 18 and 19 January.",
		bars: [
			{ id: "out", startDate: daysFromToday(-3), endDate: daysFromToday(-1), state: "out", label: "Ravi M." },
			{ id: "late", startDate: daysFromToday(0), endDate: daysFromToday(0), state: "late", label: "1 day late" },
			{
				id: "approved",
				startDate: daysFromToday(1),
				endDate: daysFromToday(2),
				state: "approved",
				label: "Meera S.",
			},
			{
				id: "waiting",
				startDate: daysFromToday(3),
				endDate: daysFromToday(4),
				state: "waiting",
				label: "Waiting",
			},
			{ id: "booked", startDate: daysFromToday(5), endDate: daysFromToday(6), state: "booked" },
			{ id: "asks", startDate: daysFromToday(7), endDate: daysFromToday(8), state: "asks", label: "Tom H." },
		],
	} satisfies SampleStrip,

	/** The days both ask for are hatched. */
	OVERLAP: {
		title: "Two requests that share a day",
		label: "Ravi M. asks for 13 to 15 January. Meera S. asks for 15 to 17 January.",
		bars: [
			{ id: "ravi", startDate: daysFromToday(2), endDate: daysFromToday(4), state: "asks", label: "Ravi M." },
			{ id: "meera", startDate: daysFromToday(4), endDate: daysFromToday(6), state: "asks", label: "Meera S." },
		],
	} satisfies SampleStrip,

	/** The late days join the bar of the loan, with a row of notes under both. */
	LATE: {
		title: "A late loan with its reminders",
		label: "Daniel O. had the tool from 2 to 8 January and is 3 days late.",
		bars: [
			{ id: "out", startDate: daysFromToday(-9), endDate: daysFromToday(-3), state: "out", label: "Daniel O." },
			{ id: "late", startDate: daysFromToday(-2), endDate: daysFromToday(0), state: "late", label: "3 days late" },
		],
		notes: {
			label: "Reminders",
			days: [
				{ date: daysFromToday(-2), text: "Sent" },
				{ date: daysFromToday(0), text: "Sent" },
				{ date: daysFromToday(2), text: "Next", isQuiet: true },
			],
			summary: "Reminders went on 9 and 11 January.\nThe next goes on 13 January.",
		},
	} satisfies SampleStrip,

	/** Seven days, with room in the bar for a note. */
	WEEK: {
		title: "A week, with a note at the end of the bar",
		label: "You have the torch until Thursday 14 January.",
		bars: [
			{
				id: "torch",
				startDate: daysFromToday(-2),
				endDate: daysFromToday(3),
				state: "out",
				label: "You have it",
				note: "Until Thu 14",
			},
		],
	} satisfies SampleStrip,

	/** A week from today with no bar. */
	EMPTY: {
		title: "Nothing booked",
		label: "Nothing is booked in the next seven days.",
		bars: [],
	} satisfies SampleStrip,
} as const;

/**
 * Loans as the table of every loan shows them.
 */
export const SAMPLE_TABLE = {
	/** One with earlier messages, one whose last message failed, and one without any. */
	LOANS: [
		{
			tool: { name: "Cordless drill", category: "power-tools", photo: null },
			borrower: { firstName: "Ravi", lastInitial: "M", email: "ravi.m@example.com" },
			lender: { firstName: "Asha", lastInitial: "K", email: "asha.k@example.com" },
			range: { startDate: daysFromToday(-2), endDate: daysFromToday(3) },
			status: "approved",
			daysOverdue: 0,
			messages: [
				{ id: "approved", sentence: "Approval notice sent 3 days ago", isFailed: false },
				{ id: "requested", sentence: "Request notice sent 4 days ago", isFailed: false },
			],
		},
		{
			tool: { name: "Orbital sander", category: "power-tools", photo: null },
			borrower: { firstName: "Meera", lastInitial: "S", email: "meera.srinivasan.long.address@example.com" },
			lender: { firstName: "Tom", lastInitial: "H", email: "tom.h@example.com" },
			range: { startDate: daysFromToday(-9), endDate: daysFromToday(-3) },
			status: "overdue",
			daysOverdue: 3,
			messages: [
				{ id: "second", sentence: "Reminder could not be delivered", isFailed: true },
				{ id: "first", sentence: "Reminder sent 2 days ago", isFailed: false },
			],
		},
		{
			tool: { name: "Combination ladder", category: "other", photo: null },
			borrower: { firstName: "Daniel", lastInitial: "O", email: "daniel.o@example.com" },
			lender: { firstName: "Asha", lastInitial: "K", email: "asha.k@example.com" },
			range: { startDate: daysFromToday(6), endDate: daysFromToday(8) },
			status: "requested",
			daysOverdue: 0,
			messages: [],
		},
	] satisfies SampleTableLoan[],
} as const;

/**
 * The category filter of the tools page.
 */
export const SAMPLE_FILTER = {
	/** Where the filter starts. */
	ALL_HREF: "/tools",
	/** All tools, then the eight categories, with made-up counts. */
	CHOICES: [
		{ href: "/tools", label: "All", count: 24 },
		...TOOL.CATEGORIES.map((category) => ({
			href: `/tools?category=${category}`,
			label: CATEGORY_DISPLAY.NAMES[category],
			count: 3,
		})),
	],
} as const;
