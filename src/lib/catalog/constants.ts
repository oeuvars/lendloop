import type { ToolCategory } from "./types";

/**
 * Stand-in catalog for the homepage until the Convex query `catalog.listed` exists.
 */
export const SAMPLE_CATALOG = {
	/** Categories in the order the homepage shows them. */
	CATEGORIES: [
		{
			slug: "power-tools",
			name: "Power tools",
			tools: [
				{ name: "Cordless drill", isOnLoan: false },
				{ name: "Circular saw", isOnLoan: false },
				{ name: "Jigsaw", isOnLoan: true },
				{ name: "Orbital sander", isOnLoan: false },
			],
		},
		{
			slug: "garden",
			name: "Garden",
			tools: [
				{ name: "Hedge trimmer", isOnLoan: false },
				{ name: "Watering can", isOnLoan: false },
				{ name: "Wheelbarrow", isOnLoan: false },
				{ name: "Leaf rake", isOnLoan: false },
			],
		},
		{
			slug: "kitchen",
			name: "Kitchen",
			tools: [
				{ name: "Stand mixer", isOnLoan: false },
				{ name: "Pasta machine", isOnLoan: false },
				{ name: "Preserving pan", isOnLoan: false },
			],
		},
		{
			slug: "camping",
			name: "Camping",
			tools: [
				{ name: "Two-person tent", isOnLoan: false },
				{ name: "Camp stove", isOnLoan: true },
				{ name: "Cool box", isOnLoan: false },
			],
		},
		{
			slug: "ladders",
			name: "Ladders",
			tools: [
				{ name: "Stepladder", isOnLoan: false },
				{ name: "Extension ladder", isOnLoan: false },
				{ name: "Roof ladder", isOnLoan: true },
			],
		},
		{
			slug: "hand-tools",
			name: "Hand tools",
			tools: [
				{ name: "Claw hammer", isOnLoan: false },
				{ name: "Socket set", isOnLoan: false },
				{ name: "Hand plane", isOnLoan: false },
				{ name: "Spirit level", isOnLoan: false },
			],
		},
	] satisfies ToolCategory[],
} as const;
