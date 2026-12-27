"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";

/**
 * Reveals a below-the-fold block once as it enters the viewport, using `IntersectionObserver`
 * (never a scroll listener). Content renders visible during SSR and without JavaScript; only blocks
 * below the fold when mounted transition in, with opacity-only fallback under reduced motion.
 */
export function ScrollReveal({
	delayMs = 0,
	className,
	children,
}: {
	delayMs?: number;
	className?: string;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;

		// Above-the-fold blocks stay visible on first paint.
		if (el.getBoundingClientRect().top <= window.innerHeight * 0.96) return;

		el.dataset.reveal = "hidden";
		const observer = new IntersectionObserver(
			([entry]) => {
				// Reveal once visible, or if the reader jumped straight past the block.
				if (!entry || (!entry.isIntersecting && entry.boundingClientRect.bottom > 0)) return;
				// Flush the hidden style once so the transition plays from it on the next frame.
				void el.offsetHeight;
				el.dataset.reveal = "shown";
				observer.disconnect();
			},
			{ threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
		);
		observer.observe(el);

		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
			className={classNames(
				"transition-[opacity,translate] duration-500 ease-(--ease-ui) data-[reveal=hidden]:opacity-0 data-[reveal=shown]:translate-y-0 data-[reveal=shown]:opacity-100 motion-safe:data-[reveal=hidden]:translate-y-4 motion-reduce:transition-opacity motion-reduce:duration-300 motion-reduce:ease-out",
				className,
			)}
		>
			{children}
		</div>
	);
}
