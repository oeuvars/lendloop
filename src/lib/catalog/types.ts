import type { Preloaded } from "convex/react";
import type { api } from "../../../convex/_generated/api";

/** The public list as the server read it, ready for a client subscription. */
export type PreloadedCatalog = Preloaded<typeof api.catalog.listed>;
