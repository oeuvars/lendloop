import { internalMutation } from "./_generated/server";
import { LendLoop } from "./model";

export const advance = internalMutation({
	args: {},
	handler: async (ctx): Promise<null> => new LendLoop({ ctx }).day.advance(),
});
