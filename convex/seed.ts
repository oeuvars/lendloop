import { internalMutation } from "./_generated/server";
import { LendLoop } from "./model";

/** Fills an empty deployment with demo data. Run it from the CLI. */
export const fill = internalMutation({
	args: {},
	handler: async (ctx): Promise<null> => new LendLoop({ ctx }).demo.fill(),
});
