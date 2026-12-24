import type { Neighbor } from "../../../shared/types";

/** How another person is named on screen. */
export class NeighborNames {
	/** "Asha K.", or "Asha" for an account without a family name. */
	describe({ firstName, lastInitial }: Neighbor) {
		return lastInitial ? `${firstName} ${lastInitial}.` : firstName;
	}

	/** "A" for Asha, to stand in for a photo. */
	initialOf({ firstName }: Pick<Neighbor, "firstName">) {
		// Spreading keeps a character outside the basic plane whole.
		return ([...firstName][0] ?? "").toUpperCase();
	}
}

export const neighborNames = new NeighborNames();
