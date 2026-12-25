import type { CSSProperties } from "react";
import { classNames } from "@/components/ui/class-names";
import { DAYLIGHT, GRAIN, LIGHTS } from "../constants";
import type { LightLayer, LightName, LightShape } from "../types";

/** A tile of black and white specks, drawn as an SVG for use as a background. */
function makeGrainTile() {
	const { TILE_SIZE, FREQUENCY, OCTAVES, SEED, DARK_ALPHA, LIGHT_ALPHA } = GRAIN;
	// One channel of the noise is copied into all four, so a speck's color and strength agree.
	const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${TILE_SIZE}' height='${TILE_SIZE}'><filter id='grain' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='${FREQUENCY}' numOctaves='${OCTAVES}' seed='${SEED}' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0'/><feComponentTransfer><feFuncR type='discrete' tableValues='0 1'/><feFuncG type='discrete' tableValues='0 1'/><feFuncB type='discrete' tableValues='0 1'/><feFuncA type='table' tableValues='${DARK_ALPHA} 0 ${LIGHT_ALPHA}'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#grain)'/></svg>`;

	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The CSS that places and paints one shape of a light. */
function shapeStyle({ left, top, width, height, tint, strength, blur, transform, pivot, falloff, isEllipse }: LightShape) {
	const paint = (share: number) => `rgb(${tint} / ${strength * share})`;
	const stops = falloff && [paint(1), ...falloff.map(([at, share]) => `${paint(share)} ${at}%`)].join(", ");
	const gradient = isEllipse ? "radial-gradient(closest-side, " : "linear-gradient(";

	return {
		left,
		top,
		width,
		height,
		transform,
		transformOrigin: pivot,
		filter: blur
			? `blur(calc(max(${blur}vw, ${blur * DAYLIGHT.BLUR_HEIGHT_RATIO}svh) * var(--blur-share, 1)))`
			: undefined,
		background: stops ? `${gradient}${stops})` : paint(1),
	} satisfies CSSProperties;
}

/**
 * The surface behind a section: its daylight, if it has any, under a fine grain. It fills the
 * nearest positioned ancestor, which must form a stacking context so the ground stays behind its content.
 */
export function Ground({ light, className }: { light?: LightName; className?: string }) {
	const layers: readonly LightLayer[] = light ? LIGHTS[light] : [];

	return (
		<div
			aria-hidden="true"
			className={classNames(
				"pointer-events-none absolute inset-0 -z-10 overflow-hidden forced-colors:hidden contrast-more:hidden",
				className,
			)}
		>
			{layers.map((layer, layerIndex) => (
				<div key={layerIndex} className={classNames("absolute inset-0 [mask-composite:intersect]", layer.className)}>
					{layer.shapes.map((shape, index) => (
						<i
							key={index}
							className={classNames(
								"absolute block",
								shape.isEllipse && "rounded-[50%]",
								shape.isWideOnly && "max-md:hidden",
							)}
							style={shapeStyle(shape)}
						/>
					))}
				</div>
			))}
			<div className="absolute inset-0" style={{ backgroundImage: makeGrainTile() }} />
		</div>
	);
}
