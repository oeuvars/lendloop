/**
 * Frame indices in the order to load them. Both ends come first, then every frame at the
 * widest stride, then the gaps at each finer one.
 */
export function loadingOrder({ frameCount, strides }: { frameCount: number; strides: readonly number[] }) {
	const order = new Set([0, frameCount - 1]);

	for (const stride of strides) {
		for (let index = 0; index < frameCount; index += stride) order.add(index);
	}

	return [...order];
}

/** The loaded index closest to `target`, or undefined when nothing has loaded. */
export function closestTo(target: number, { among }: { among: Iterable<number> }) {
	let closest: number | undefined;

	for (const index of among) {
		if (closest === undefined || Math.abs(index - target) < Math.abs(closest - target)) closest = index;
	}

	return closest;
}
