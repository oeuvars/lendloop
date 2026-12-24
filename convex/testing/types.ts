import type { convexTest } from "convex-test";
import type { Id } from "../_generated/dataModel";
import type schema from "../schema";

/** The `convex-test` instance bound to this schema. */
export type Convex = ReturnType<typeof convexTest<typeof schema.tables>>;

/** A function a client can call, named `module:export`. */
export interface PublicFunction {
	name: string;
	isMutation: boolean;
}

/** A signed-in neighbor of the test world. */
export interface Member {
	userId: Id<"users">;
	email: string;
	/** Calls functions as this user. */
	client: ReturnType<Convex["withIdentity"]>;
}
