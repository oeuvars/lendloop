import { Group } from "three";
import { MEADOW_PLANTING } from "../constants";
import type { FieldUniforms } from "../types";
import { Centres } from "./centres";
import { Grass } from "./grass";
import { Leaves } from "./leaves";
import { Petals } from "./petals";
import { Planting } from "./planting";
import { Stems } from "./stems";

/** Everything that grows in the meadow. */
export class Flora {
	readonly group = new Group();
	private readonly plants: (Centres | Grass | Leaves | Petals | Stems)[];

	constructor({ field, isCompact }: { field: FieldUniforms; isCompact: boolean }) {
		const planting = new Planting(MEADOW_PLANTING.SEED);
		const { near, far, leaves } = planting.plan();

		this.plants = [
			new Grass(
				planting.grass(isCompact ? MEADOW_PLANTING.GRASS_BLADES_COMPACT : MEADOW_PLANTING.GRASS_BLADES),
				{ field },
			),
			new Leaves(leaves, { field }),
			new Stems([...near, ...far], { field }),
			new Petals(near, { field, planting, segments: [24, 28] }),
			new Petals(far, { field, planting, segments: [8, 9] }),
			new Centres(near, { field }),
		];
		this.group.add(...this.plants.map(({ mesh }) => mesh));
	}

	dispose(): void {
		for (const plant of this.plants) plant.dispose();
	}
}
