import { GLYPH } from "@/components/ui/constants";
import type { ThemeName } from "@/components/ui/types";
import { THEME_ACTIONS } from "./constants";

export function ThemeGlyph({ theme }: { theme: ThemeName }) {
	return (
		<svg
			viewBox={`0 0 ${GLYPH.GRID} ${GLYPH.GRID}`}
			width={GLYPH.GRID}
			height={GLYPH.GRID}
			fill="none"
			stroke="currentColor"
			strokeWidth={GLYPH.STROKE_WIDTH}
			strokeLinecap="square"
			aria-hidden="true"
			focusable="false"
		>
			<path d={THEME_ACTIONS[theme].path} />
		</svg>
	);
}
