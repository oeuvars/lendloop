import type { Lender, Neighbor } from "../../../shared/types";
import { NEIGHBOR_WORDS } from "./constants";

/** How another person is named on screen. */
export class NeighborNames {
	/** "Asha K.", or "Asha" for an account without a family name. */
	describe({ firstName, lastInitial }: Neighbor) {
		return lastInitial ? `${firstName} ${lastInitial}.` : firstName;
	}

	/** "Asha K., Trusted Lender", or the name alone for a lender without the badge. */
	describeLender(lender: Lender) {
		const name = this.describe(lender);

		return lender.isTrustedLender ? `${name}, ${NEIGHBOR_WORDS.TRUSTED_LENDER}` : name;
	}

	/** "A" for Asha, to stand in for a photo. */
	initialOf({ firstName }: Pick<Neighbor, "firstName">) {
		// Spreading keeps a character outside the basic plane whole.
		return ([...firstName][0] ?? "").toUpperCase();
	}
}

export const neighborNames = new NeighborNames();
