"use client";

import type { ReactNode } from "react";
import { Toaster as SonnerToaster, toast as sonner, type ToasterProps } from "sonner";
import { buttonVariants } from "./button";
import { classNames } from "./class-names";
import { ERROR_TEXT, TOAST } from "./constants";
import type { ToastOptions } from "./types";

/**
 * Where toasts appear: bottom left, or across the bottom of a phone. Render it once, inside
 * the theme scope whose colors it should take.
 */
export function Toaster(props: ToasterProps) {
	// Sonner's stylesheet is outside Tailwind's layers, so it wins over a plain utility. The
	// important ones replace its timing, its travel distance, and its removed outline.
	const toastClasses = classNames(
		// The close gap and sides leave an error beside a button two lines.
		"flex w-(--width) items-center gap-2 rounded-panel border border-ink bg-surface-raised px-3 py-3 font-sans text-small text-ink",
		// The type selector outranks the plain colors above.
		"data-[type=error]:border-signal data-[type=error]:text-signal",
		"motion-safe:duration-200! motion-safe:ease-(--ease-ui)! motion-safe:*:duration-200! motion-reduce:transition-[opacity]! motion-reduce:duration-150! motion-reduce:ease-out!",
		"motion-safe:data-[mounted=false]:[--y:translateY(0.5rem)]! motion-safe:data-[front=true]:data-[removed=true]:data-[swipe-out=false]:[--y:translateY(0.5rem)]! motion-reduce:[--y:translateY(0)]!",
		"data-[expanded=false]:data-[front=false]:*:opacity-0",
		"focus-visible:outline-2! focus-visible:outline-solid! focus-visible:outline-ink!",
	);

	return (
		<SonnerToaster
			position="bottom-left"
			offset={TOAST.OFFSET_PX}
			mobileOffset={TOAST.MOBILE_OFFSET_PX}
			gap={TOAST.GAP_PX}
			icons={{ error: null }}
			toastOptions={{
				unstyled: true,
				classNames: {
					toast: toastClasses,
					content: "min-w-0 grow",
					title: "wrap-anywhere",
					actionButton: classNames(buttonVariants({ variant: "secondary", size: "small" }), "shrink-0"),
				},
			}}
			{...props}
		/>
	);
}

/** Says what happened. Needs a mounted `Toaster`. */
export const toast = {
	message(sentence: ReactNode, { durationMs, ...options }: ToastOptions = {}) {
		return sonner.message(sentence, { ...options, duration: durationMs });
	},
	error(sentence: ReactNode, { durationMs = TOAST.ERROR_DURATION_MS, ...options }: ToastOptions = {}) {
		return sonner.error(
			<>
				{ERROR_TEXT.PREFIX} {sentence}
			</>,
			{ ...options, duration: durationMs },
		);
	},
};
