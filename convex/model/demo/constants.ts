/**
 * Fictional neighbors for the demo board. No issuer can produce these token
 * identifiers, so nobody can sign in with one. A Clerk test account can stand in
 * for a neighbor through the CLI, which puts the account's token on that
 * neighbor's row until the stand-in ends.
 */
export const DEMO_NEIGHBORS = {
	/** One admin, one trusted lender, three other users. */
	PEOPLE: [
		{
			tokenIdentifier: "demo-seed|archer-queen",
			firstName: "Archer",
			lastInitial: "Q",
			email: "archer.queen@anurag.gg",
			role: "admin",
			isTrustedLender: false,
		},
		{
			tokenIdentifier: "demo-seed|barbarian-king",
			firstName: "Barbarian",
			lastInitial: "K",
			email: "barbarian.king@anurag.gg",
			role: "user",
			isTrustedLender: true,
		},
		{
			tokenIdentifier: "demo-seed|healer",
			firstName: "Healer",
			lastInitial: "",
			email: "healer@anurag.gg",
			role: "user",
			isTrustedLender: false,
		},
		{
			tokenIdentifier: "demo-seed|dragon-rider",
			firstName: "Dragon",
			lastInitial: "R",
			email: "dragon.rider@anurag.gg",
			role: "user",
			isTrustedLender: false,
		},
		{
			tokenIdentifier: "demo-seed|witch",
			firstName: "Witch",
			lastInitial: "",
			email: "witch@anurag.gg",
			role: "user",
			isTrustedLender: false,
		},
	],
} as const;

/**
 * How a Clerk test account stands in for a demo neighbor.
 */
export const DEMO_STAND_IN = {
	/** Clerk treats every address with this subaddress as a test address, on any domain. */
	TEST_ADDRESS_MARK: "+clerk_test@",

	/** Sits between the neighbor's token and the account's in the token of a parked row. */
	TOKEN_SEPARATOR: "|",

	/** Sorts right after the separator, so it closes the range of a neighbor's parked rows. */
	AFTER_SEPARATOR: "}",
} as const;

/**
 * Listings on the demo board, across every category.
 */
export const DEMO_TOOLS = {
	/**
	 * Oldest first, with the categories mixed because the board shows the newest
	 * first. `owner` is the first name of one of the demo neighbors.
	 */
	LISTINGS: [
		{
			owner: "Barbarian",
			name: "Cordless drill",
			category: "power-tools",
			condition: "good",
			description: "18 V drill with two batteries, a charger and a set of bits.",
		},
		{
			owner: "Dragon",
			name: "Claw hammer",
			category: "hand-tools",
			condition: "worn",
			description: "16 oz hammer with a wooden handle.",
		},
		{
			owner: "Witch",
			name: "Stepladder",
			category: "other",
			condition: "good",
			description: "Five tread aluminium stepladder.",
		},
		{
			owner: "Healer",
			name: "Stand mixer",
			category: "kitchen",
			condition: "good",
			description: "5 litre bowl with whisk, paddle and dough hook.",
		},
		{
			owner: "Barbarian",
			name: "Two-person tent",
			category: "camping",
			condition: "good",
			description: "Dome tent with a flysheet, pegs and a repair sleeve.",
		},
		{
			owner: "Barbarian",
			name: "Hedge trimmer",
			category: "garden",
			condition: "good",
			description: "Electric trimmer with a 50 cm blade and a 10 m lead.",
		},
		{
			owner: "Archer",
			name: "Circular saw",
			category: "power-tools",
			condition: "good",
			description: "18 V saw with a 165 mm blade. Comes with a battery and a rip fence.",
		},
		{
			owner: "Archer",
			name: "Socket set",
			category: "hand-tools",
			condition: "good",
			description: "Metric sockets from 8 to 24 mm with a ratchet.",
		},
		{
			owner: "Dragon",
			name: "Car ramps",
			category: "automotive",
			condition: "good",
			description: "Pair of steel ramps rated for 2 tonnes.",
		},
		{
			owner: "Archer",
			name: "Pressure washer",
			category: "cleaning",
			condition: "good",
			description: "Electric washer with a patio attachment.",
		},
		{
			owner: "Barbarian",
			name: "Extension ladder",
			category: "other",
			condition: "fair",
			description: "Two sections, 6 m when extended.",
		},
		{
			owner: "Healer",
			name: "Pasta machine",
			category: "kitchen",
			condition: "new",
			description: "Hand crank machine with a table clamp.",
		},
		{
			owner: "Witch",
			name: "Camp stove",
			category: "camping",
			condition: "fair",
			description: "Single burner. Gas canister not included.",
		},
		{
			owner: "Barbarian",
			name: "Wheelbarrow",
			category: "garden",
			condition: "worn",
			description: "85 litre barrow. The tyre holds air.",
		},
		{
			owner: "Barbarian",
			name: "Jigsaw",
			category: "power-tools",
			condition: "fair",
			description: "Corded. Includes wood and metal blades.",
		},
		{
			owner: "Witch",
			name: "Hand plane",
			category: "hand-tools",
			condition: "fair",
			description: "Bench plane, recently sharpened.",
		},
		{
			owner: "Archer",
			name: "Trolley jack",
			category: "automotive",
			condition: "good",
			description: "2 tonne jack with a long handle.",
		},
		{
			owner: "Healer",
			name: "Carpet cleaner",
			category: "cleaning",
			condition: "fair",
			description: "Upright cleaner. Bring your own solution.",
		},
		{
			owner: "Dragon",
			name: "Roof ladder",
			category: "other",
			condition: "good",
			description: "4 m ladder with a ridge hook.",
		},
		{
			owner: "Witch",
			name: "Preserving pan",
			category: "kitchen",
			condition: "good",
			description: "9 litre stainless steel pan with a jam thermometer.",
		},
		{
			owner: "Dragon",
			name: "Cool box",
			category: "camping",
			condition: "good",
			description: "30 litre box with two ice packs.",
		},
		{
			owner: "Healer",
			name: "Watering can",
			category: "garden",
			condition: "good",
			description: "10 litre can with a fine rose.",
		},
		{
			owner: "Dragon",
			name: "Orbital sander",
			category: "power-tools",
			condition: "new",
			description: "Palm sander with a dust bag. Bring your own discs.",
		},
	],
} as const;

/**
 * Loans on the demo board, one for each state the app shows.
 */
export const DEMO_LOANS = {
	/**
	 * `startsIn` and `endsIn` are days from today. The `daysAgo` values date what
	 * has already happened. `notices` are listed oldest first.
	 */
	BORROWINGS: [
		{
			tool: "Pressure washer",
			borrower: "Dragon",
			status: "returned",
			startsIn: -20,
			endsIn: -18,
			requestedDaysAgo: 24,
			decidedDaysAgo: 23,
			returnedDaysAgo: 18,
			notices: [
				{ kind: "loan.approved", status: "sent", daysAgo: 23 },
				{ kind: "loan.returned", status: "sent", daysAgo: 18 },
			],
		},
		{
			tool: "Roof ladder",
			borrower: "Witch",
			status: "approved",
			startsIn: -8,
			endsIn: -3,
			requestedDaysAgo: 12,
			decidedDaysAgo: 11,
			returnedDaysAgo: null,
			notices: [
				{ kind: "loan.approved", status: "sent", daysAgo: 11 },
				{ kind: "loan.overdue", status: "sent", daysAgo: 2 },
			],
		},
		{
			tool: "Pasta machine",
			borrower: "Archer",
			status: "expired",
			startsIn: -4,
			endsIn: -2,
			requestedDaysAgo: 7,
			decidedDaysAgo: null,
			returnedDaysAgo: null,
			notices: [{ kind: "loan.expired", status: "sent", daysAgo: 3 }],
		},
		{
			tool: "Jigsaw",
			borrower: "Healer",
			status: "approved",
			startsIn: -2,
			endsIn: 3,
			requestedDaysAgo: 6,
			decidedDaysAgo: 5,
			returnedDaysAgo: null,
			notices: [{ kind: "loan.approved", status: "unconfirmed", daysAgo: 5 }],
		},
		{
			tool: "Wheelbarrow",
			borrower: "Witch",
			status: "cancelled",
			startsIn: 1,
			endsIn: 1,
			requestedDaysAgo: 5,
			decidedDaysAgo: null,
			returnedDaysAgo: null,
			notices: [{ kind: "loan.cancelled", status: "sent", daysAgo: 4 }],
		},
		{
			tool: "Camp stove",
			borrower: "Dragon",
			status: "declined",
			startsIn: 2,
			endsIn: 4,
			requestedDaysAgo: 4,
			decidedDaysAgo: 3,
			returnedDaysAgo: null,
			notices: [{ kind: "loan.declined", status: "dead", daysAgo: 3 }],
		},
		{
			tool: "Two-person tent",
			borrower: "Archer",
			status: "approved",
			startsIn: 9,
			endsIn: 12,
			requestedDaysAgo: 3,
			decidedDaysAgo: 2,
			returnedDaysAgo: null,
			notices: [{ kind: "loan.approved", status: "sent", daysAgo: 2 }],
		},
		{
			tool: "Stand mixer",
			borrower: "Dragon",
			status: "requested",
			startsIn: 5,
			endsIn: 7,
			requestedDaysAgo: 1,
			decidedDaysAgo: null,
			returnedDaysAgo: null,
			notices: [{ kind: "loan.requested", status: "sent", daysAgo: 1 }],
		},
		{
			tool: "Cordless drill",
			borrower: "Archer",
			status: "requested",
			startsIn: 10,
			endsIn: 11,
			requestedDaysAgo: 1,
			decidedDaysAgo: null,
			returnedDaysAgo: null,
			notices: [{ kind: "loan.requested", status: "sent", daysAgo: 1 }],
		},
	],

	/** Error text stored on the notice that was never delivered. */
	DEAD_NOTICE_ERROR: "n8n did not answer within the time limit.",
} as const;
