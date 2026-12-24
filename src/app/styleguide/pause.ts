import { SIMULATION } from "./constants";

/** Waits as long as a pretend request takes. */
export function pause() {
	return new Promise<void>((resolve) => setTimeout(resolve, SIMULATION.DELAY_MS));
}
