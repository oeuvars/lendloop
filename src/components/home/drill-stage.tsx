"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { DRILL_OUTLINE, DRILL_TURN, OPENING_LAYOUT, PAGE_LAYOUT, RENDERS, TOOL_SHADOW } from "./constants";
import { DrillTurn } from "./drill-turn";
import { Ground } from "./ground";
import { RenderImage } from "./render-image";
import type { DataSaverNavigator } from "./types";

/** The opening screen with the drill. Where the layout leaves room to scroll, the drill turns. */
export function DrillStage({ className, children }: { className?: string; children: ReactNode }) {
	const trackRef = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const stillRef = useRef<HTMLImageElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const track = trackRef.current;
		const stage = stageRef.current;
		const still = stillRef.current;
		const canvas = canvasRef.current;
		if (!track || !stage || !still || !canvas) return;
		if ((navigator as DataSaverNavigator).connection?.saveData) return;

		const reducedMotion = window.matchMedia(DRILL_TURN.REDUCED_MOTION_QUERY);
		const listeners = new AbortController();
		let cancelStart = () => {};

		const start = () => {
			const turn = new DrillTurn({ canvas, still });
			let scrollFrame = 0;
			let isOnScreen = false;

			const follow = () => {
				scrollFrame = 0;
				const runway = track.offsetHeight - stage.offsetHeight;
				if (runway <= 0 || reducedMotion.matches) return turn.show(0);

				turn.load();
				turn.show(-track.getBoundingClientRect().top / runway);
			};
			const schedule = () => {
				scrollFrame ||= requestAnimationFrame(follow);
			};

			const visibility = new IntersectionObserver(([entry]) => {
				isOnScreen = entry.isIntersecting;
				// Also runs on the way out, so a jump down the page ends on the last frame.
				schedule();
			});
			const sizes = new ResizeObserver(() => {
				turn.resize();
				schedule();
			});
			visibility.observe(track);
			sizes.observe(canvas);
			window.addEventListener(
				"scroll",
				() => {
					if (isOnScreen) schedule();
				},
				{ passive: true, signal: listeners.signal },
			);
			reducedMotion.addEventListener("change", schedule, { signal: listeners.signal });

			cancelStart = () => {
				cancelAnimationFrame(scrollFrame);
				visibility.disconnect();
				sizes.disconnect();
				turn.dispose();
			};
		};

		const startWhenIdle = () => {
			if (typeof window.requestIdleCallback === "function") {
				const handle = window.requestIdleCallback(start, { timeout: DRILL_TURN.IDLE_TIMEOUT_MS });
				cancelStart = () => window.cancelIdleCallback(handle);
			} else {
				const handle = setTimeout(start, DRILL_TURN.IDLE_FALLBACK_DELAY_MS);
				cancelStart = () => clearTimeout(handle);
			}
		};

		if (document.readyState === "complete") startWhenIdle();
		else window.addEventListener("load", startWhenIdle, { once: true, signal: listeners.signal });

		return () => {
			listeners.abort();
			cancelStart();
		};
	}, []);

	return (
		<div ref={trackRef} className={classNames(OPENING_LAYOUT.TRACK, className)}>
			<div ref={stageRef} className={classNames(PAGE_LAYOUT.GRID, OPENING_LAYOUT.STAGE)}>
				<Ground light="slant" />
				<div className={OPENING_LAYOUT.DRILL_ROOM}>
					<div
						className={classNames(OPENING_LAYOUT.DRILL, TOOL_SHADOW.TURNING_CAST)}
						style={
							{
								aspectRatio: `${RENDERS.DRILL.width} / ${RENDERS.DRILL.height}`,
								"--drill-aspect": RENDERS.DRILL.height / RENDERS.DRILL.width,
								"--drill-tip": DRILL_OUTLINE.TIP,
								"--drill-left": DRILL_OUTLINE.LEFT,
								"--drill-right": DRILL_OUTLINE.RIGHT,
								"--drill-top": DRILL_OUTLINE.TOP,
								"--drill-bottom": DRILL_OUTLINE.BOTTOM,
							} as CSSProperties
						}
					>
						<RenderImage
							ref={stillRef}
							render={RENDERS.DRILL}
							sizes={OPENING_LAYOUT.DRILL_SIZES}
							fetchPriority="high"
							className="size-full"
						/>
						<canvas ref={canvasRef} aria-hidden="true" className={OPENING_LAYOUT.TURNING_DRILL} />
					</div>
				</div>
				{children}
			</div>
		</div>
	);
}
