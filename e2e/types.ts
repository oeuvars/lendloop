import type { TEST_PEOPLE } from "./constants";
import type { Neighbor } from "./neighbor";

/** Which side of a test a person takes. */
export type Role = keyof typeof TEST_PEOPLE.FIRST_NAME;

/** What a lender types to list a tool. Category and condition are picked from the app's menus. */
export type Tool = {
	name: string;
	description: string;
};

/** What identifies one expected message. */
export type Email = {
	recipient: string;
	subject: string;
};

/** A signed-in test user and the page they drive. */
export type Person = {
	neighbor: Neighbor;
	emailAddress: string;
};
