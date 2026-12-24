import type { PublicTool } from "../shared/types";
import { publicQuery } from "./lib/functions";
import { LendLoop } from "./model";

export const listed = publicQuery({
	args: {},
	handler: async (ctx): Promise<PublicTool[]> => new LendLoop({ ctx }).tools.listed(),
});
