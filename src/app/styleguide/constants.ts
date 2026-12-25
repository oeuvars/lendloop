import { shiftCalendarDate } from "@/components/ui/calendar-date";
import type { NavigationLink } from "@/components/ui/types";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { TOOL } from "../../../shared/constants";
import type { DateRange, PublicTool, ToolCondition } from "../../../shared/types";
import type { GuideSection, PaletteToken, SampleLoan, SpecimenTheme } from "./types";

/**
 * The fixed day every sample date counts from, so the page renders the same on any day.
 */
export const SAMPLE_CLOCK = {
	/** A Monday. */
	TODAY: "2027-01-11",
} as const;

function daysFromToday(days: number) {
	return shiftCalendarDate(SAMPLE_CLOCK.TODAY, { days });
}

/**
 * How the specimens pretend to talk to a server.
 */
export const SIMULATION = {
	/** How long a pretend request takes (in milliseconds). */
	DELAY_MS: 900,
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
	/** Every button variant and state. */
	BUTTONS: { id: "buttons", title: "Buttons" },
	/** Statuses and counts. */
	STATUS: { id: "status", title: "Status and counts" },
	/** Specification lists. */
	SPECIFICATIONS: { id: "specifications", title: "Specification lists" },
	/** The listing and request forms. */
	FORMS: { id: "forms", title: "Forms" },
	/** Filter chips, tabs, and the switch. */
	CONTROLS: { id: "controls", title: "Filters, tabs, and switch" },
	/** Loan lists and the admin table. */
	RECORDS: { id: "records", title: "Records" },
	/** Notices, loading, empty states, toasts, and confirmations. */
	FEEDBACK: { id: "feedback", title: "Feedback" },
	/** The signed-in frame. */
	NAVIGATION: { id: "navigation", title: "Navigation" },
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
		{ token: "ink-muted", role: "Secondary text", light: "#4d5158", dark: "#9ea4ad" },
		{ token: "rule", role: "Dividers between rows", light: "rgb(0 0 0 / 0.18)", dark: "rgb(255 255 255 / 0.16)" },
		{ token: "volt", role: "Block behind text", light: "#dffd0a", dark: "#dffd0a" },
		{ token: "on-volt", role: "Text on volt", light: "#000000", dark: "#000000", on: "volt" },
		{ token: "action", role: "Primary button", light: "#000000", dark: "#eceef1" },
		{ token: "on-action", role: "Primary button label", light: "#ffffff", dark: "#000000", on: "action" },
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
		{ className: "text-display-1", size: "clamp(2.75rem, 1.35rem + 5.2vw, 6rem)", copy: "Borrow what you need." },
		{ className: "text-display-2", size: "clamp(2.25rem, 1.5rem + 2.9vw, 4rem)", copy: "Lend what you don’t." },
		{ className: "text-title", size: "1.75rem", copy: "Cordless drill" },
		{ className: "text-heading", size: "1.25rem", copy: "You have no requests" },
		{ className: "text-body", size: "1rem", copy: "Pick your dates and the lender approves or declines." },
		{ className: "text-small", size: "0.875rem", copy: "Asha K. has not answered yet." },
		{ className: "text-data", size: "0.75rem", copy: "12 Jan to 14 Jan" },
		{ className: "text-data-small", size: "0.6875rem", copy: "Trusted Lender" },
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
 * Days already lent out in the request form.
 */
export const SAMPLE_BOOKINGS = {
	/** Two booked ranges ahead of today. */
	RANGES: [
		{ startDate: daysFromToday(3), endDate: daysFromToday(5) },
		{ startDate: daysFromToday(12), endDate: daysFromToday(18) },
	] satisfies DateRange[],
} as const;

/**
 * Invented loans that cover every status.
 */
export const SAMPLE_LOANS = {
	/** Requests for the caller's tools. */
	INCOMING: [
		{
			tool: "Cordless drill",
			category: "power-tools",
			person: "Ravi M.",
			status: "requested",
			startDate: daysFromToday(2),
			endDate: daysFromToday(4),
			activity: ["Request notice sent 3 hours ago"],
		},
		{
			tool: "Stand mixer",
			category: "kitchen",
			person: "Meera S.",
			email: "meera.s@example.com",
			status: "approved",
			startDate: daysFromToday(-1),
			endDate: daysFromToday(2),
			activity: ["Approval notice not confirmed"],
		},
		{
			tool: "Pressure washer",
			category: "cleaning",
			person: "Daniel O.",
			email: "daniel.o@example.com",
			status: "overdue",
			daysLate: 6,
			startDate: daysFromToday(-9),
			endDate: daysFromToday(-6),
			activity: ["Approval notice sent 11 days ago", "Reminder sent 2 days ago"],
		},
		{
			tool: "Extension ladder",
			category: "other",
			person: "Tom H.",
			status: "returned",
			startDate: daysFromToday(-20),
			endDate: daysFromToday(-18),
			activity: ["Return notice sent 17 days ago"],
		},
	] satisfies SampleLoan[],

	/** The caller's own requests. */
	MINE: [
		{
			tool: "Jigsaw",
			category: "power-tools",
			person: "Asha K.",
			status: "requested",
			canCancel: true,
			startDate: daysFromToday(9),
			endDate: daysFromToday(11),
			activity: ["Request notice sent 1 day ago"],
		},
		{
			tool: "Two-person tent",
			category: "camping",
			person: "Ravi M.",
			email: "ravi.m@example.com",
			status: "approved",
			canCancel: true,
			startDate: daysFromToday(14),
			endDate: daysFromToday(20),
			activity: ["Approval notice could not be delivered"],
		},
		{
			tool: "Circular saw",
			category: "power-tools",
			person: "Meera S.",
			status: "declined",
			startDate: daysFromToday(6),
			endDate: daysFromToday(7),
			activity: ["Decline notice sent 4 days ago"],
		},
		{
			tool: "Camp stove",
			category: "camping",
			person: "Daniel O.",
			status: "cancelled",
			startDate: daysFromToday(4),
			endDate: daysFromToday(4),
			activity: ["Cancellation notice sent 5 days ago"],
		},
		{
			tool: "Hedge trimmer",
			category: "garden",
			person: "Tom H.",
			status: "expired",
			startDate: daysFromToday(-6),
			endDate: daysFromToday(-5),
			activity: ["Expiry notice sent 5 days ago"],
		},
	] satisfies SampleLoan[],
} as const;

/**
 * Lenders as the admin sees them.
 */
export const SAMPLE_LENDERS = {
	/** Name, listing count, and badge. */
	ACCOUNTS: [
		{ name: "Asha K.", listings: 9, isTrusted: true },
		{ name: "Ravi M.", listings: 4, isTrusted: false },
		{ name: "Meera S.", listings: 1, isTrusted: false },
	],
} as const;

/**
 * The empty state of every list the app has.
 */
export const SAMPLE_EMPTY_STATES = {
	/** My listings, my requests, incoming, and tools under a filter. */
	LISTS: [
		{
			title: "You have no listings",
			sentence: "Add a tool you own and neighbors can ask to borrow it.",
			action: { label: "Add a tool", href: "/listings" },
		},
		{
			title: "You have no requests",
			sentence: "Pick a tool, choose your dates, and send the lender a request.",
			action: { label: "Browse tools", href: "/tools" },
		},
		{
			title: "No one has asked yet",
			sentence: "Requests for your tools show up here for you to approve or decline.",
			action: { label: "View my listings", href: "/listings" },
		},
		{
			title: "No automotive tools listed",
			sentence: "Nothing in this category is listed right now.",
			action: { label: "Show all tools", href: "/tools" },
		},
	],
} as const;

/**
 * Made-up listings for the specimens.
 */
export const SAMPLE_CATALOG = {
	/** Listed tools as an anonymous visitor sees them. */
	TOOLS: [
		{ name: "Cordless drill", category: "power-tools", isOnLoan: false },
		{ name: "Circular saw", category: "power-tools", isOnLoan: false },
		{ name: "Jigsaw", category: "power-tools", isOnLoan: true },
		{ name: "Orbital sander", category: "power-tools", isOnLoan: false },
		{ name: "Tape measure", category: "hand-tools", isOnLoan: false },
		{ name: "Socket set", category: "hand-tools", isOnLoan: false },
		{ name: "Claw hammer", category: "hand-tools", isOnLoan: false },
		{ name: "Spirit level", category: "hand-tools", isOnLoan: false },
		{ name: "Hedge trimmer", category: "garden", isOnLoan: false },
		{ name: "Wheelbarrow", category: "garden", isOnLoan: false },
		{ name: "Leaf rake", category: "garden", isOnLoan: false },
		{ name: "Watering can", category: "garden", isOnLoan: false },
		{ name: "Stand mixer", category: "kitchen", isOnLoan: false },
		{ name: "Pasta machine", category: "kitchen", isOnLoan: false },
		{ name: "Preserving pan", category: "kitchen", isOnLoan: false },
		{ name: "Two-person tent", category: "camping", isOnLoan: false },
		{ name: "Camp stove", category: "camping", isOnLoan: true },
		{ name: "Cool box", category: "camping", isOnLoan: false },
		{ name: "Pressure washer", category: "cleaning", isOnLoan: true },
		{ name: "Carpet cleaner", category: "cleaning", isOnLoan: false },
		{ name: "Car jack", category: "automotive", isOnLoan: false },
		{ name: "Jump starter", category: "automotive", isOnLoan: false },
		{ name: "Stepladder", category: "other", isOnLoan: false },
		{ name: "Extension ladder", category: "other", isOnLoan: true },
	] satisfies PublicTool[],
} as const;

/**
 * The category filter of the tools page.
 */
export const SAMPLE_FILTER = {
	/** Where the filter starts. */
	ALL_HREF: "/tools",
	/** All tools, then the design's eight categories. */
	CHOICES: [
		{ href: "/tools", label: "All", count: SAMPLE_CATALOG.TOOLS.length },
		...TOOL.CATEGORIES.map((category) => ({
			href: `/tools?category=${category}`,
			label: CATEGORY_DISPLAY.NAMES[category],
			count: SAMPLE_CATALOG.TOOLS.filter((tool) => tool.category === category).length,
		})),
	],
} as const;

/**
 * The signed-in navigation of an admin with three requests waiting.
 */
export const SAMPLE_NAVIGATION = {
	/** Links in bar order, with the current one marked by hand. */
	LINKS: [
		{ href: "/tools", label: "All tools" },
		{ href: "/listings", label: "My listings" },
		{ href: "/requests", label: "My requests" },
		{ href: "/incoming", label: "Incoming", isCurrent: true, badge: { count: 3, label: "3 pending requests" } },
		{ href: "/admin", label: "Admin" },
	] satisfies NavigationLink[],
} as const;

/**
 * Dates as the lists write them, for example "12 Jan".
 */
export const SHORT_DATE = {
	/** Day before month, with the month named. */
	LOCALE: "en-GB",
	/** Day and short month. */
	OPTIONS: { day: "numeric", month: "short" },
} as const;
