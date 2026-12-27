import { RegistrationMark } from "@/components/ui/registration-marks";

/**
 * Exact normalized coordinates (0..1 of the 1400x1750 render) exported by `art/poster.py`.
 * Keeping the SVG viewBox identical to the image locks the axis lines to the parts at any size.
 */
const VIEW_WIDTH = 1400;
const VIEW_HEIGHT = 1750;

const GUIDES = {
	boreStart: [0.015, 0.1427] as const,
	boreEnd: [0.925, 0.5446] as const,
	bitBase: [0.20005, 0.22445] as const,
	jawsCenter: [0.27107, 0.25582] as const,
	jaws: [
		[0.28039, 0.23102],
		[0.24945, 0.27261],
		[0.28353, 0.26389],
	] as const,
	chuckFront: [0.34169, 0.28701] as const,
	collarFront: [0.51044, 0.36154] as const,
	barrelFront: [0.62292, 0.41122] as const,
	triggerRecess: [0.70382, 0.56101] as const,
	triggerFront: [0.57, 0.5045] as const,
	batteryTop: [0.58966, 0.67458] as const,
	batteryBottom: [0.46, 0.8195] as const,
} as const;

const px = ([x, y]: readonly [number, number]) => ({
	x: x * VIEW_WIDTH,
	y: y * VIEW_HEIGHT,
});

/**
 * Poster artwork for the desktop sign-in column: an exploded cordless drill rendered in Blender
 * (`art/poster.py`) paired with a volt band and technical assembly lines.
 */
export function SignInArtwork() {
	const boreStart = px(GUIDES.boreStart);
	const boreEnd = px(GUIDES.boreEnd);
	const bitBase = px(GUIDES.bitBase);
	const jawsCenter = px(GUIDES.jawsCenter);
	const chuckFront = px(GUIDES.chuckFront);
	const collarFront = px(GUIDES.collarFront);
	const barrelFront = px(GUIDES.barrelFront);
	const triggerRecess = px(GUIDES.triggerRecess);
	const triggerFront = px(GUIDES.triggerFront);
	const batteryTop = px(GUIDES.batteryTop);
	const batteryBottom = px(GUIDES.batteryBottom);

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none relative hidden min-h-0 flex-1 items-center justify-center py-4 select-none [container-type:size] lg:flex"
		>
			{/* Full-bleed volt accent band framed by hairlines, placed across the collar and barrel. */}
			<div className="absolute -inset-x-8 top-[42%] h-[clamp(4.25rem,17%,7.25rem)] -translate-y-1/2 border-y border-ink/12 bg-volt" />

			{/* Exact 4:5 box sized against the flex slot so SVG guides stay locked to the render with no letterboxing. */}
			<div className="relative h-[min(100cqh,125cqw)] w-[min(100cqw,80cqh)]">
				<RegistrationMark className="absolute -top-1 -left-1 text-ink/40" />
				<RegistrationMark className="absolute -top-1 -right-1 text-ink/40" />
				<RegistrationMark className="absolute -bottom-1 -left-1 text-ink/40" />
				<RegistrationMark className="absolute -right-1 -bottom-1 text-ink/40" />

				{/* Behind-object dashed bore, jaw, trigger, and battery drop axes. */}
				<svg
					viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
					className="absolute inset-0 h-full w-full overflow-visible"
					fill="none"
					focusable="false"
				>
					{/* Main bore axis through bit, jaws, chuck, collar, and barrel. */}
					<line
						x1={boreStart.x}
						y1={boreStart.y}
						x2={boreEnd.x}
						y2={boreEnd.y}
						stroke="rgb(0 0 0 / 0.42)"
						strokeWidth="3.2"
						strokeDasharray="12 10"
					/>
					{/* Radial alignment ticks for each separated chuck jaw. */}
					{GUIDES.jaws.map((jaw, index) => {
						const p = px(jaw);
						return (
							<line
								key={index}
								x1={jawsCenter.x}
								y1={jawsCenter.y}
								x2={p.x}
								y2={p.y}
								stroke="rgb(0 0 0 / 0.36)"
								strokeWidth="2.4"
								strokeDasharray="7 6"
							/>
						);
					})}
					{/* Trigger forward pull axis. */}
					<line
						x1={triggerFront.x}
						y1={triggerFront.y}
						x2={triggerRecess.x}
						y2={triggerRecess.y}
						stroke="rgb(0 0 0 / 0.4)"
						strokeWidth="2.8"
						strokeDasharray="9 8"
					/>
					{/* Battery drop axis from handle base through both battery shells. */}
					<line
						x1={batteryTop.x}
						y1={batteryTop.y}
						x2={batteryBottom.x}
						y2={batteryBottom.y}
						stroke="rgb(0 0 0 / 0.4)"
						strokeWidth="2.8"
						strokeDasharray="9 8"
					/>
					{/* Subtle datum nodes marking the explosion stations along the bore. */}
					{[bitBase, chuckFront, collarFront, barrelFront].map((node, index) => (
						<circle
							key={index}
							cx={node.x}
							cy={node.y}
							r="7"
							fill="var(--ground)"
							stroke="rgb(0 0 0 / 0.55)"
							strokeWidth="2.8"
						/>
					))}
					<circle cx={boreStart.x} cy={boreStart.y} r="6.5" fill="rgb(0 0 0 / 0.72)" />
					<circle cx={batteryBottom.x} cy={batteryBottom.y} r="6.5" fill="rgb(0 0 0 / 0.72)" />
				</svg>

				{/* eslint-disable-next-line @next/next/no-img-element -- Static pre-rendered asset at exact sizes. */}
				<img
					src="/brand/drill-exploded-700.webp"
					srcSet="/brand/drill-exploded-700.webp 700w, /brand/drill-exploded-1400.webp 1400w"
					sizes="(min-width: 64rem) 38rem, 0px"
					width={VIEW_WIDTH}
					height={VIEW_HEIGHT}
					alt=""
					decoding="async"
					className="relative h-full w-full object-contain"
				/>
			</div>
		</div>
	);
}
