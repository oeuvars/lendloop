/** The two sides of a loan. */
export type Role = "lender" | "borrower";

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
