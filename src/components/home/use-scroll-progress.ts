import { type RefObject, useEffect, useEffectEvent } from "react";

/** Reports how far a tall section has scrolled past its pinned content, from 0 to 1. */
export function useScrollProgress(
	section: RefObject<HTMLElement | null>,
	onProgress: (progress: number) => void,
): void {
	const report = useEffectEvent(onProgress);

	useEffect(() => {
		const measure = () => {
			if (!section.current) return;
			const { top, height } = section.current.getBoundingClientRect();
			const distance = Math.max(1, height - window.innerHeight);
			report(Math.min(1, Math.max(0, -top / distance)));
		};
		measure();
		window.addEventListener("scroll", measure, { passive: true });
		window.addEventListener("resize", measure);
		return () => {
			window.removeEventListener("scroll", measure);
			window.removeEventListener("resize", measure);
		};
	}, [section]);
}
