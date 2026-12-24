import { FEATURED_TULIPS, MEADOW_PLANTING } from "../constants";
import type { Blade, Leaf, PlantingPlan, Stalk } from "../types";

/** Decides where every plant grows. The same seed always gives the same meadow. */
export class Planting {
	private state: number;

	constructor(seed: number) {
		this.state = seed;
	}

	/** A repeatable random number from low up to high. */
	between(low: number, high: number): number {
		this.state = (this.state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return low + (((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296) * (high - low);
	}

	plan(): PlantingPlan {
		const near = [...this.featured(), ...this.buds()];
		const far = this.distant();
		return { near, far, leaves: [...near.flatMap((tulip) => this.leavesUnder(tulip)), ...this.looseLeaves()] };
	}

	private featured(): Stalk[] {
		return FEATURED_TULIPS.map(([x, footHeight, z, scale, openness, ...facing]) => {
			const lean: Stalk["lean"] = [this.between(-0.13, 0.13), this.between(-0.05, 0.05)];
			const height = footHeight - MEADOW_PLANTING.GROUND;
			return {
				root: [x - lean[0] * height, MEADOW_PLANTING.GROUND, z],
				height,
				lean,
				facing: [facing[0], facing[1], facing[2]],
				scale,
				openness,
				seed: this.between(0, 1),
			};
		});
	}

	private distant(): Stalk[] {
		return Array.from({ length: MEADOW_PLANTING.DISTANT_TULIPS }, () => {
			const depth = this.between(0, 1);
			return {
				root: [this.between(-1, 1) * (3 + depth * 5), MEADOW_PLANTING.GROUND, -2.6 - depth * 9.5],
				height: this.between(0.7, 1.35),
				lean: [this.between(-0.1, 0.1), 0],
				facing: [this.between(-0.2, 0.2), 1, this.between(-0.1, 0.2)],
				scale: this.between(0.26, 0.4),
				openness: this.between(0.25, 0.9),
				seed: this.between(0, 1),
			};
		});
	}

	private buds(): Stalk[] {
		return Array.from({ length: MEADOW_PLANTING.BUDS }, () => {
			const x = this.between(-1, 1);
			// Tall stems keep to the sides, so they never cross the headline.
			const clearance = 0.4 + 0.6 * Math.min(1, Math.abs(x) * 1.4);
			return {
				root: [x * 3.1, MEADOW_PLANTING.GROUND, this.between(-2.4, 0.7)],
				height: this.between(0.7, 1.35) * clearance + 0.2,
				lean: [this.between(-0.16, 0.16), this.between(-0.05, 0.05)],
				facing: [this.between(-0.16, 0.16), 1, this.between(-0.05, 0.12)],
				scale: this.between(0.2, 0.3),
				openness: this.between(0, 0.14),
				seed: this.between(0, 1),
			};
		});
	}

	/** Grass across the whole meadow, thinning with distance. */
	grass(blades: number): Blade[] {
		return Array.from({ length: blades }, () => {
			const depth = this.between(0, 1) ** 1.5;
			const z = 2.7 - depth * 14;
			const x = this.between(-1, 1) * (1.6 + (5.2 - z) * 0.55);
			const isTall = this.between(0, 1) > 0.9;
			return {
				root: [x, MEADOW_PLANTING.GROUND, z],
				height: this.between(0.45, 0.98) * (isTall ? 1.45 : 1) * (z > 1 ? 0.62 : 1),
				width: this.between(0.007, 0.016) * (isTall ? 0.6 : 1),
				heading: this.between(0, Math.PI * 2),
				seed: this.between(0, 1),
			};
		});
	}

	/** Leaves at the foot of one tulip. */
	leavesUnder({ root, height, scale }: Stalk): Leaf[] {
		const turn = this.between(0, Math.PI * 2);
		return Array.from({ length: MEADOW_PLANTING.LEAVES_PER_TULIP }, (_unused, order) => ({
			root,
			length: Math.min(height * this.between(0.6, 0.9), 1.15),
			width: 0.06 + scale * this.between(0.1, 0.17),
			heading: turn + order * 2.3 + this.between(-0.3, 0.3),
			arch: this.between(0.2, 0.55),
			seed: this.between(0, 1),
		}));
	}

	private looseLeaves(): Leaf[] {
		return Array.from({ length: MEADOW_PLANTING.LOOSE_LEAVES }, () => {
			const z = this.between(-5.5, 0.8);
			return {
				root: [this.between(-1, 1) * (3 - z * 0.5), MEADOW_PLANTING.GROUND, z],
				length: this.between(0.45, 0.85),
				width: this.between(0.07, 0.12),
				heading: this.between(0, Math.PI * 2),
				arch: this.between(0.15, 0.6),
				seed: this.between(0, 1),
			};
		});
	}
}
