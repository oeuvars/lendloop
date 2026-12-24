import { clerkSetup } from "@clerk/testing/playwright";

/** Loads the env files and fetches the testing token the workers inherit. */
export default async function setUpClerk() {
	await clerkSetup();
}
