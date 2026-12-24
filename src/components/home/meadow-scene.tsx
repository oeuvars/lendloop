"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { Meadow } from "@/lib/meadow";
import type { MeadowMood } from "@/lib/meadow/types";
import { useReducedMotion } from "./use-reduced-motion";
import { useScrollProgress } from "./use-scroll-progress";

/** A pinned full-screen meadow that plays its story while the section scrolls. */
export function MeadowScene({ mood, children }: { mood: MeadowMood; children: ReactNode }) {
	const section = useRef<HTMLElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const meadow = useRef<Meadow>(null);
	const latestProgress = useRef(0);
	const isStill = useReducedMotion();

	useScrollProgress(section, (progress) => {
		latestProgress.current = progress;
		section.current?.style.setProperty("--progress", String(progress));
		meadow.current?.scrollTo(progress);
	});

	useEffect(() => {
		const surface = canvas.current;
		if (!surface) return;

		let scene: Meadow;
		try {
			scene = new Meadow({ canvas: surface, mood, isStill });
		} catch (error) {
			// Without WebGL the section keeps its plain background and all of its text.
			console.warn("The meadow could not be drawn.", error);
			return;
		}
		meadow.current = scene;
		scene.scrollTo(latestProgress.current);

		const sizes = new ResizeObserver(([{ contentRect }]) => scene.resize(contentRect));
		sizes.observe(surface);
		const visibility = new IntersectionObserver(([{ isIntersecting }]) =>
			isIntersecting ? scene.start() : scene.stop(),
		);
		visibility.observe(surface);
		const followPointer = ({ clientX, clientY }: PointerEvent) =>
			scene.touch({
				x: (clientX / window.innerWidth) * 2 - 1,
				y: 1 - (clientY / window.innerHeight) * 2,
			});
		window.addEventListener("pointermove", followPointer, { passive: true });

		return () => {
			window.removeEventListener("pointermove", followPointer);
			visibility.disconnect();
			sizes.disconnect();
			scene.dispose();
			meadow.current = null;
		};
	}, [mood, isStill]);

	return (
		<section ref={section} data-mood={mood} className="meadow">
			<div className="meadow-stage">
				{/* A new canvas per mode, because a disposed one cannot be drawn on again. */}
				<canvas key={String(isStill)} ref={canvas} aria-hidden="true" className="meadow-canvas" />
				<div className="meadow-copy">{children}</div>
			</div>
		</section>
	);
}
