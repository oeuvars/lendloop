"use client";

import {
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type CSSProperties,
	type KeyboardEvent,
	type PointerEvent,
	type ReactNode,
	type Ref,
} from "react";
import { classNames } from "./class-names";
import "./motion.css";

type Phase = "idle" | "holding" | "done";
type Input = "pointer" | "key" | null;

interface Motion {
	raf: number;
	p: number;
	from: number;
	to: number;
	start: number;
}

interface Gesture {
	pointerId: number | null;
	start: number;
	rect: DOMRect | null;
}

const TAP_MS = 250;
const HIT_PAD = 10;
const LINEAR = (t: number) => t;
const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);

const LABEL_SPAN =
	"[grid-area:1/1] inline-flex items-center gap-2 whitespace-nowrap [transition:transform_240ms_var(--hb-ease-out),opacity_200ms_ease,filter_200ms_ease]";

/**
 * Hold-to-confirm destructive pill button whose liquid signal fill sweeps across while held and
 * snaps back if released early (adapted from React Bits HoldButton). Supports pointer and
 * keyboard (`Space`/`Enter`) holds, `Escape` cancel, and opacity-only reduced motion.
 */
export function HoldButton({
	children = "Hold to remove",
	doneLabel = "Removed",
	size = "medium",
	fillDirection = "right",
	holdTime = 1500,
	releaseTime = 200,
	wave = true,
	waveAmplitude = 6,
	resetAfter = 1200,
	disabled = false,
	onHold,
	onTap,
	className,
	ref,
}: {
	children?: ReactNode;
	doneLabel?: ReactNode;
	size?: "small" | "medium";
	fillDirection?: "right" | "up";
	holdTime?: number;
	releaseTime?: number;
	wave?: boolean;
	waveAmplitude?: number;
	resetAfter?: number;
	disabled?: boolean;
	onHold?: () => void;
	onTap?: () => void;
	className?: string;
	ref?: Ref<HTMLButtonElement>;
}) {
	const [phase, setPhase] = useState<Phase>("idle");
	const [input, setInput] = useState<Input>(null);
	const phaseRef = useRef<Phase>("idle");
	const inputRef = useRef<Input>(null);
	const buttonRef = useRef<HTMLButtonElement | null>(null);
	const gesture = useRef<Gesture>({ pointerId: null, start: 0, rect: null });
	const timers = useRef({ complete: 0, reset: 0 });
	const motion = useRef<Motion>({ raf: 0, p: 0, from: 0, to: 0, start: 0 });
	const onHoldRef = useRef(onHold);
	const onTapRef = useRef(onTap);
	const hintId = useId();

	const go = (next: Phase, kind: Input = null) => {
		phaseRef.current = next;
		inputRef.current = kind;
		setPhase(next);
		setInput(kind);
	};

	const clearTimers = () => {
		clearTimeout(timers.current.complete);
		clearTimeout(timers.current.reset);
	};

	const drive = (to: number, duration: number, ease: (t: number) => number, startedAt: number) => {
		const m = motion.current;
		cancelAnimationFrame(m.raf);
		m.from = m.p;
		m.to = to;
		m.start = startedAt;
		const step = (now: number) => {
			const t = duration > 0 ? Math.min(1, (now - m.start) / duration) : 1;
			m.p = m.from + (m.to - m.from) * ease(t);
			buttonRef.current?.style.setProperty("--hb-p", m.p.toFixed(4));
			if (t < 1) {
				m.raf = requestAnimationFrame(step);
				return;
			}
			m.raf = 0;
			if (m.to === 1) finishHold(now);
		};
		m.raf = requestAnimationFrame(step);
	};

	const finishHold = (now: number) => {
		if (phaseRef.current !== "holding") return;
		if (now - gesture.current.start < holdTime - 50) return;
		clearTimers();
		go("done", inputRef.current);
		onHoldRef.current?.();
		if (resetAfter > 0) {
			timers.current.reset = window.setTimeout(() => {
				go("idle");
				drive(0, releaseTime, EASE_OUT, performance.now());
			}, resetAfter);
		}
	};

	const begin = (kind: Input) => {
		if (disabled || phaseRef.current !== "idle") return false;
		const button = buttonRef.current;
		if (!button) return false;
		if (kind === "pointer") button.focus({ preventScroll: true });
		const now = performance.now();
		gesture.current.start = now;
		gesture.current.rect = button.getBoundingClientRect();
		go("holding", kind);
		drive(1, holdTime, LINEAR, now);
		timers.current.complete = window.setTimeout(() => finishHold(performance.now()), holdTime + 100);
		return true;
	};

	const release = ({ drifted = false }: { drifted?: boolean } = {}) => {
		if (phaseRef.current !== "holding") return;
		clearTimers();
		gesture.current.pointerId = null;
		const now = performance.now();
		const held = now - gesture.current.start;
		go("idle");
		drive(0, releaseTime, EASE_OUT, now);
		if (!drifted && held < TAP_MS) onTapRef.current?.();
	};
	const releaseRef = useRef(release);

	useLayoutEffect(() => {
		onHoldRef.current = onHold;
		onTapRef.current = onTap;
		releaseRef.current = release;
	});

	const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
		if (event.button !== 0 || !event.isPrimary || gesture.current.pointerId !== null) return;
		if (!begin("pointer")) return;
		gesture.current.pointerId = event.pointerId;
		try {
			event.currentTarget.setPointerCapture(event.pointerId);
		} catch {}
	};

	const endPointer = (event: PointerEvent<HTMLButtonElement>, options?: { drifted?: boolean }) => {
		if (event.pointerId !== gesture.current.pointerId) return;
		gesture.current.pointerId = null;
		try {
			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}
		} catch {}
		release(options);
	};

	const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
		if (event.pointerId !== gesture.current.pointerId) return;
		const r = gesture.current.rect;
		if (!r) return;
		const out =
			event.clientX < r.left - HIT_PAD ||
			event.clientX > r.right + HIT_PAD ||
			event.clientY < r.top - HIT_PAD ||
			event.clientY > r.bottom + HIT_PAD;
		if (out) endPointer(event, { drifted: true });
	};

	const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
		if (event.pointerType !== "touch") endPointer(event, { drifted: true });
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key === "Escape") {
			release({ drifted: true });
			return;
		}
		if (event.key === " " || event.key === "Enter") {
			event.preventDefault();
			if (!event.repeat) begin("key");
		}
	};

	const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key === " " || event.key === "Enter") {
			event.preventDefault();
			if (inputRef.current === "key") release();
		}
	};

	useEffect(() => {
		if (disabled) releaseRef.current({ drifted: true });
	}, [disabled]);

	useLayoutEffect(() => {
		const button = buttonRef.current;
		if (!button) return undefined;
		const measure = () => {
			button.style.setProperty("--hb-w", `${button.offsetWidth}px`);
			button.style.setProperty("--hb-h", `${button.offsetHeight}px`);
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(button);
		return () => ro.disconnect();
	}, []);

	useEffect(() => {
		if (phase !== "holding") return undefined;
		const cancel = () => releaseRef.current({ drifted: true });
		const onVisibility = () => {
			if (document.hidden) cancel();
		};
		window.addEventListener("blur", cancel);
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			window.removeEventListener("blur", cancel);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [phase]);

	useEffect(() => {
		const t = timers.current;
		const m = motion.current;
		return () => {
			clearTimeout(t.complete);
			clearTimeout(t.reset);
			cancelAnimationFrame(m.raf);
		};
	}, []);

	function assignRef(node: HTMLButtonElement | null) {
		buttonRef.current = node;
		if (typeof ref === "function") ref(node);
		else if (ref) ref.current = node;
	}

	const labels = (
		<>
			<span
				className={`${LABEL_SPAN} group-data-[phase=done]:opacity-0 group-data-[phase=done]:blur-[2px]`}
				aria-hidden={phase === "done"}
			>
				{children}
			</span>
			<span
				className={`${LABEL_SPAN} translate-y-[3px] opacity-0 blur-[2px] group-data-[phase=done]:translate-y-0 group-data-[phase=done]:opacity-100 group-data-[phase=done]:blur-0`}
				aria-hidden={phase !== "done"}
			>
				{doneLabel}
			</span>
		</>
	);

	const cssVars = {
		"--hb-radius": "var(--radius-panel)",
		"--hb-fill": "var(--signal-fill)",
		"--hb-text": "var(--signal)",
		"--hb-fill-text": "var(--on-signal)",
		"--hb-hold": `${holdTime}ms`,
		"--hb-cycles": holdTime / 1100,
		"--hb-release": `${releaseTime}ms`,
		"--hb-wave": `${wave ? waveAmplitude : 0}px`,
		"--hb-ease-out": "cubic-bezier(0.23, 1, 0.32, 1)",
	} as CSSProperties;

	return (
		<button
			ref={assignRef}
			data-slot="hold-button"
			type="button"
			disabled={disabled}
			data-phase={phase}
			data-input={input ?? undefined}
			data-direction={fillDirection === "up" ? "up" : "right"}
			aria-describedby={hintId}
			aria-live="polite"
			style={cssVars}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={(event) => endPointer(event)}
			onPointerCancel={(event) => endPointer(event, { drifted: true })}
			onLostPointerCapture={(event) => endPointer(event, { drifted: true })}
			onPointerLeave={handlePointerLeave}
			onBlur={() => release({ drifted: true })}
			onKeyDown={handleKeyDown}
			onKeyUp={handleKeyUp}
			onContextMenu={(event) => event.preventDefault()}
			className={classNames(
				"hb-root group relative isolate m-0 inline-grid cursor-pointer touch-manipulation select-none place-items-center rounded-panel border border-signal bg-transparent text-signal outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] transition-[scale,background-color] duration-150 ease-(--ease-ui) hover:bg-signal/6 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink data-[phase=holding]:scale-[0.96] disabled:pointer-events-none disabled:cursor-default disabled:opacity-40",
				size === "small"
					? "min-h-8 px-4 py-1 text-data-small leading-[1.2] pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-[7px]"
					: "min-h-11 px-6 py-2 text-data leading-[1.2] max-[22.5rem]:px-5",
				className,
			)}
		>
			<span
				className="hb-pulse pointer-events-none absolute inset-0 z-0 rounded-panel opacity-0 group-data-[phase=done]:animate-[hb-pulse_600ms_var(--hb-ease-out)_forwards]"
				aria-hidden="true"
			/>
			<span className="hb-label relative z-2 grid place-items-center">{labels}</span>
			<span
				className="pointer-events-none absolute -inset-px z-3 [clip-path:inset(0_round_var(--radius-panel))]"
				aria-hidden="true"
			>
				<span className="hb-fill absolute inset-0 grid place-items-center bg-signal-fill text-on-signal">
					<span className="hb-label grid place-items-center">{labels}</span>
				</span>
				<span className="hb-crest absolute inset-0 grid place-items-center bg-signal-fill text-on-signal">
					<span className="hb-label grid place-items-center">{labels}</span>
				</span>
			</span>
			<span id={hintId} className="sr-only">
				Press and hold for {Math.round(holdTime / 100) / 10} seconds to confirm
			</span>
		</button>
	);
}
