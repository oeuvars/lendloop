/**
 * A sorted copy. `keys` gives what an item is compared by, and the first key that differs decides.
 * `YYYY-MM-DD` days compared as text come out in date order.
 */
export function sortedBy<T>(items: readonly T[], keys: (item: T) => (string | number)[]): T[] {
	return [...items].sort((first, second) => {
		const others = keys(second);

		for (const [index, key] of keys(first).entries()) {
			const other = others[index];
			const difference =
				typeof key === "number" ? key - Number(other) : key.localeCompare(String(other));
			if (difference !== 0) return difference;
		}

		return 0;
	});
}
