"use client";

import { useEffect, useRef } from "react";
import type { ToolCategory } from "@/lib/catalog/types";
import { Bed } from "@/lib/meadow/bed";
import type { BedSlot } from "@/lib/meadow/types";
import { useReducedMotion } from "./use-reduced-motion";

/** Every listed tool as a tulip with its name at the foot. A tool on loan is a bare stem. */
export function ToolBed({ categories }: { categories: ToolCategory[] }) {
	const section = useRef<HTMLElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const isStill = useReducedMotion();

	useEffect(() => {
		const ground = section.current;
		const surface = canvas.current;
		if (!ground || !surface) return;

		let bed: Bed;
		try {
			bed = new Bed({ canvas: surface, isStill });
		} catch (error) {
			// Without WebGL the names close up into a plain list.
			ground.toggleAttribute("data-without-flowers", true);
			console.warn("The tulip bed could not be drawn.", error);
			return;
		}

		const plant = () => {
			const { left, top, width, height } = ground.getBoundingClientRect();
			const spots = [...ground.querySelectorAll<HTMLElement>("li")];
			const slots = spots.map((spot): BedSlot => {
				const box = spot.getBoundingClientRect();
				return {
					x: box.left + box.width / 2 - left,
					y: box.top + Number.parseFloat(getComputedStyle(spot).paddingTop) - top - 8,
					isInBloom: !spot.hasAttribute("data-on-loan"),
				};
			});
			bed.plant({ width, height, spacing: spots[0]?.offsetWidth ?? 0, slots });
		};
		const sizes = new ResizeObserver(plant);
		sizes.observe(ground);
		const visibility = new IntersectionObserver(
			([{ isIntersecting }]) => (isIntersecting ? bed.start() : bed.stop()),
			{ rootMargin: "0px 0px -25% 0px" },
		);
		visibility.observe(ground);
		const followPointer = ({ clientX, clientY }: PointerEvent) => {
			const { left, top, width, height } = ground.getBoundingClientRect();
			bed.touch({ x: ((clientX - left) / width) * 2 - 1, y: 1 - ((clientY - top) / height) * 2 });
		};
		ground.addEventListener("pointermove", followPointer, { passive: true });

		return () => {
			ground.removeEventListener("pointermove", followPointer);
			visibility.disconnect();
			sizes.disconnect();
			bed.dispose();
		};
	}, [categories, isStill]);

	return (
		<section ref={section} aria-labelledby="listed-tools" className="tool-bed">
			{/* A new canvas per mode, because a disposed one cannot be drawn on again. */}
			<canvas key={String(isStill)} ref={canvas} aria-hidden="true" className="tool-bed-canvas" />
			<h2 id="listed-tools">Free to borrow today</h2>
			<p>Each tulip is a tool on a neighbor&rsquo;s shelf. The bare stems are out on loan.</p>
			<div className="tool-groups">
				{categories.map(({ slug, name, tools }) => (
					<div key={slug} className="tool-group">
						<h3>{name}</h3>
						<ul>
							{tools.map((tool) => (
								<li key={tool.name} data-on-loan={tool.isOnLoan || undefined}>
									{tool.name}
									{tool.isOnLoan && <small>on loan</small>}
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</section>
	);
}
