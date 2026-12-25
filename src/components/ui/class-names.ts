import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { TAILWIND_SCALE } from "./constants";

// Without the custom scale, `text-body` reads as a color and a later `text-ink` removes it.
const mergeTailwind = extendTailwindMerge({
	extend: {
		theme: {
			text: [...TAILWIND_SCALE.TEXT],
			radius: [...TAILWIND_SCALE.RADIUS],
			spacing: [...TAILWIND_SCALE.SPACING],
		},
	},
});

/** Joins class names, letting a later Tailwind utility replace an earlier one it conflicts with. */
export function classNames(...values: ClassValue[]) {
	return mergeTailwind(clsx(values));
}
