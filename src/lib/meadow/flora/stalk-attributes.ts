import { InstancedBufferAttribute, type InstancedBufferGeometry } from "three";
import type { Stalk } from "../types";

/** Writes one instance per stalk, in the layout every plant shader reads. */
export function setStalkAttributes(geometry: InstancedBufferGeometry, stalks: Stalk[]): void {
	const attribute = (size: number, read: (stalk: Stalk) => number[]) =>
		new InstancedBufferAttribute(new Float32Array(stalks.flatMap(read)), size);

	geometry.setAttribute("root", attribute(3, ({ root }) => root));
	geometry.setAttribute("stalk", attribute(4, ({ height, lean, scale }) => [height, ...lean, scale]));
	geometry.setAttribute("facing", attribute(3, ({ facing }) => facing));
	geometry.setAttribute("trait", attribute(2, ({ openness, seed }) => [openness, seed]));
	geometry.instanceCount = stalks.length;
}
