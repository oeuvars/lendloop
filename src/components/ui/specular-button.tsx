"use client";

import Link from "next/link";
import {
	useEffect,
	useLayoutEffect,
	useRef,
	type AnchorHTMLAttributes,
	type ButtonHTMLAttributes,
	type CSSProperties,
	type ReactNode,
	type Ref,
} from "react";
import { classNames } from "./class-names";
import { ArrowUpRightGlyph } from "./glyphs";

const PAD = 24;
const TAU = Math.PI * 2;

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uRadius;
uniform float uPx;
uniform float uSpot;
uniform vec2 uEntry;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform vec2 uWindow;
uniform float uThickness;
uniform float uGlow;
out vec4 outColor;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float loopPosition(vec2 p, vec2 b, float r) {
  vec2 inner = b - r;
  float arc = 1.5707963 * r;
  float quarter = inner.x + inner.y + arc;
  vec2 a = abs(p);
  vec2 q = a - inner;
  float s = q.x > 0.0 && q.y > 0.0
    ? inner.y + atan(q.y, q.x) * r
    : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
  if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
  else if (p.y < 0.0) s = 4.0 * quarter - s;
  return s / max(4.0 * quarter, 0.0001);
}

float lobe(float position, float center) {
  float gap = abs(fract(position - center + 0.5) - 0.5);
  return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, gap);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = roundedBox(p, uHalf, uRadius);
  float position = loopPosition(p, uHalf, uRadius);
  float key = lobe(position, uSpot);
  float back = lobe(position, uSpot + 0.5);
  float streak = key + back * 0.45;
  float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.35);
  float band = smoothstep(-width - 0.6, -width + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
  float inside = 1.0 - smoothstep(-0.6, 0.6, d);
  vec2 pool = (p - uEntry) / (uHalf.y * vec2(1.6, 1.1));
  float glow = streak * 0.2 * exp(-abs(d + width * 0.5) / (5.0 * uPx)) + inside * 0.08 * exp(-dot(pool, pool));
  float light = clamp((band * streak + glow * uGlow) * uIntensity, 0.0, 1.0);
  vec4 base = vec4(uBaseColor, 1.0) * hair * 0.6;
  outColor = vec4(uLineColor, 1.0) * light + base * (1.0 - light);
}`;

const UNIFORMS = [
	"uCenter",
	"uHalf",
	"uRadius",
	"uPx",
	"uSpot",
	"uEntry",
	"uLineColor",
	"uBaseColor",
	"uIntensity",
	"uWindow",
	"uThickness",
	"uGlow",
] as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const wrap = (value: number) => value - Math.floor(value);

function loopPosition(x: number, y: number, halfX: number, halfY: number, r: number) {
	const innerX = halfX - r;
	const innerY = halfY - r;
	const arc = (Math.PI / 2) * r;
	const quarter = innerX + innerY + arc;
	const ax = Math.abs(x);
	const ay = Math.abs(y);
	const qx = ax - innerX;
	const qy = ay - innerY;
	let s: number;
	if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
	else if (qx > qy) s = Math.min(ay, innerY);
	else s = innerY + arc + innerX - Math.min(ax, innerX);
	if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
	else if (y < 0) s = 4 * quarter - s;
	return wrap(s / Math.max(4 * quarter, 0.0001));
}

function rimPoint(position: number, halfX: number, halfY: number, r: number): [number, number] {
	const innerX = halfX - r;
	const innerY = halfY - r;
	const arc = (Math.PI / 2) * r;
	const quarter = innerX + innerY + arc;
	let s = wrap(position) * 4 * quarter;
	let signX = 1;
	let signY = 1;
	if (s > 3 * quarter) {
		s = 4 * quarter - s;
		signY = -1;
	} else if (s > 2 * quarter) {
		s -= 2 * quarter;
		signX = -1;
		signY = -1;
	} else if (s > quarter) {
		s = 2 * quarter - s;
		signX = -1;
	}
	let x = innerX - (s - innerY - arc);
	let y = halfY;
	if (s <= innerY) {
		x = halfX;
		y = s;
	} else if (s <= innerY + arc) {
		const angle = (s - innerY) / Math.max(r, 0.0001);
		x = innerX + Math.cos(angle) * r;
		y = innerY + Math.sin(angle) * r;
	}
	return [x * signX, y * signY];
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
	gl.deleteShader(shader);
	return null;
}

function link(gl: WebGL2RenderingContext) {
	const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
	const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
	const program = gl.createProgram();
	if (!vertex || !fragment || !program) return null;
	gl.attachShader(program, vertex);
	gl.attachShader(program, fragment);
	gl.bindAttribLocation(program, 0, "aPosition");
	gl.linkProgram(program);
	gl.deleteShader(vertex);
	gl.deleteShader(fragment);
	if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
	gl.deleteProgram(program);
	return null;
}

interface SpecularSettings {
	lineColor: string;
	baseColor: string;
	intensity: number;
	idleIntensity: number;
	shineSize: number;
	shineFade: number;
	thickness: number;
	glow: number;
	speed: number;
	followMouse: boolean;
	proximity: number;
	autoAnimate: boolean;
	disabled: boolean;
}

export type SpecularButtonProps = {
	children: ReactNode;
	/** Renders a Next.js link with the same specular rim when provided. */
	href?: string;
	size?: "medium" | "small";
	hasArrow?: boolean;
	isPending?: boolean;
	disabled?: boolean;
	/** Optional overrides for the shader rim; defaults adapt to the surrounding button palette. */
	lineColor?: string;
	baseColor?: string;
	intensity?: number;
	idleIntensity?: number;
	shineSize?: number;
	shineFade?: number;
	thickness?: number;
	glow?: number;
	speed?: number;
	followMouse?: boolean;
	proximity?: number;
	autoAnimate?: boolean;
	className?: string;
	style?: CSSProperties;
	ref?: Ref<HTMLElement>;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "ref" | "style" | "className"> &
	Pick<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel">;

/**
 * Primary pill action button with a WebGL2 specular rim highlight that glides around the edge and
 * tracks the cursor (adapted from React Bits SpecularButton). Colors automatically adapt to the
 * surrounding theme scope (volt gleam on dark action pills, crisp edge on volt pills) and degrade
 * cleanly to a static LendLoop pill without WebGL2 or under `prefers-reduced-motion`.
 */
export function SpecularButton({
	children,
	href,
	size = "medium",
	hasArrow = false,
	isPending = false,
	disabled = false,
	lineColor,
	baseColor,
	intensity = 1,
	idleIntensity = 0.4,
	shineSize = 14,
	shineFade = 36,
	thickness = 1.6,
	glow = 0.85,
	speed = 0.45,
	followMouse = true,
	proximity = 260,
	autoAnimate = true,
	className,
	style,
	type = "button",
	onClick,
	ref,
	...rest
}: SpecularButtonProps) {
	const elementRef = useRef<HTMLElement | null>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const wakeRef = useRef<(() => void) | null>(null);

	const isDisabled = disabled || isPending;
	const settings: SpecularSettings = {
		lineColor: lineColor ?? "",
		baseColor: baseColor ?? "",
		intensity: Math.max(0, intensity),
		idleIntensity: clamp(idleIntensity, 0, 1),
		shineSize: Math.max(0, shineSize),
		shineFade: Math.max(0, shineFade),
		thickness: Math.max(0, thickness),
		glow: Math.max(0, glow),
		speed,
		followMouse,
		proximity: Math.max(1, proximity),
		autoAnimate,
		disabled: isDisabled,
	};
	const settingsRef = useRef(settings);

	useLayoutEffect(() => {
		settingsRef.current = settings;
		wakeRef.current?.();
	});

	useEffect(() => {
		const button = elementRef.current;
		const canvas = canvasRef.current;
		const gl = canvas?.getContext("webgl2", {
			alpha: true,
			premultipliedAlpha: true,
			antialias: false,
			depth: false,
			stencil: false,
		});
		if (!button || !canvas || !gl) return undefined;
		const program = link(gl);
		if (!program) return undefined;

		const uniforms: Record<string, WebGLUniformLocation | null> = {};
		for (const name of UNIFORMS) uniforms[name] = gl.getUniformLocation(program, name);
		const buffer = gl.createBuffer();
		const vao = gl.createVertexArray();
		gl.bindVertexArray(vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		gl.bindVertexArray(null);

		const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
		const reduceQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
		let prefersReduced = reduceQuery?.matches ?? false;
		const colorCache = new Map<string, number[]>();
		const view = { width: 1, height: 1, ratio: 1 };
		const pointer = { x: 0, y: 0, known: false };
		const state = { spot: 0, level: 0, press: 0, ready: false };
		let raf = 0;
		let last = 0;
		let visible = true;

		const parseRgb = (raw: string): number[] => {
			const cached = colorCache.get(raw);
			if (cached) return cached;
			let rgb = [1, 1, 1];
			if (probe) {
				probe.clearRect(0, 0, 1, 1);
				probe.fillStyle = "#000000";
				probe.fillStyle = raw;
				probe.fillRect(0, 0, 1, 1);
				const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
				rgb = [r / 255, g / 255, b / 255];
			}
			colorCache.set(raw, rgb);
			return rgb;
		};

		const luminance = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

		// Derive specular rim colors from the live button fill so light, dark, and volt scopes stay crisp.
		const resolveColors = (s: SpecularSettings) => {
			const computed = getComputedStyle(button);
			const bgRgb = parseRgb(computed.backgroundColor);
			const isLightFill = luminance(bgRgb) > 0.45;
			const volt = computed.getPropertyValue("--volt").trim() || "#ff7a29";
			const line = s.lineColor || (isLightFill ? "#ffffff" : volt);
			const base = s.baseColor || (isLightFill ? "#a34e1a" : "#3a3f47");
			return { line: parseRgb(line), base: parseRgb(base) };
		};

		const cornerRadius = () => {
			const parsed = Number.parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0;
			return Math.min(parsed, view.width / 2, view.height / 2);
		};

		const restSpot = () => {
			const r = cornerRadius();
			const inset = r * (1 - Math.SQRT1_2);
			return loopPosition(inset - view.width / 2, view.height / 2 - inset, view.width / 2, view.height / 2, r);
		};

		const aim = (s: SpecularSettings) => {
			if (!s.followMouse || s.disabled || !pointer.known || prefersReduced) return null;
			const rect = button.getBoundingClientRect();
			const scale = rect.width / view.width || 1;
			const halfX = view.width / 2;
			const halfY = view.height / 2;
			const x = (pointer.x - rect.left - rect.width / 2) / scale;
			const y = (rect.top + rect.height / 2 - pointer.y) / scale;
			const distance = Math.hypot(Math.max(Math.abs(x) - halfX, 0), Math.max(Math.abs(y) - halfY, 0));
			const t = clamp(1 - distance / s.proximity, 0, 1);
			const near = t * t * (3 - 2 * t);
			const nearest = loopPosition(x, y, halfX, halfY, cornerRadius());
			if (distance > 0) return { spot: nearest, near };
			const depth = clamp(Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / (halfY * 0.8), 0, 1);
			const sway = restSpot() - (x / halfX) * 0.06 - (y / halfY) * 0.02;
			const offset = sway - nearest - Math.round(sway - nearest);
			return { spot: wrap(nearest + offset * depth * depth * (3 - 2 * depth)), near };
		};

		const draw = (s: SpecularSettings) => {
			const { width, height } = view;
			const scaleX = canvas.width / (width + PAD * 2);
			const scaleY = canvas.height / (height + PAD * 2);
			const { line, base } = resolveColors(s);
			const r = cornerRadius();
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.useProgram(program);
			gl.uniform2f(uniforms.uCenter, (PAD + width / 2) * scaleX, (PAD + height / 2) * scaleY);
			gl.uniform2f(uniforms.uHalf, (width / 2) * scaleX, (height / 2) * scaleY);
			gl.uniform1f(uniforms.uRadius, r * scaleX);
			gl.uniform1f(uniforms.uPx, view.ratio);
			const [rimX, rimY] = rimPoint(state.spot, width / 2, height / 2, r);
			const pull =
				1 - Math.min(0.35 * (height / 2), Math.hypot(rimX, rimY)) / Math.max(Math.hypot(rimX, rimY), 0.0001);
			gl.uniform1f(uniforms.uSpot, state.spot);
			gl.uniform2f(uniforms.uEntry, rimX * pull * scaleX, rimY * pull * scaleY);
			gl.uniform3fv(uniforms.uLineColor, line);
			gl.uniform3fv(uniforms.uBaseColor, base);
			gl.uniform1f(uniforms.uIntensity, s.intensity * (state.level + state.press * 0.8));
			gl.uniform2f(uniforms.uWindow, s.shineSize / 360 + state.press * 0.06, s.shineFade / 360 + 0.0001);
			gl.uniform1f(uniforms.uThickness, s.thickness);
			gl.uniform1f(uniforms.uGlow, s.glow);
			gl.bindVertexArray(vao);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			gl.bindVertexArray(null);
		};

		const frame = (now: number) => {
			raf = 0;
			if (!visible) return;
			const s = settingsRef.current;
			const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
			last = now;
			const target = aim(s);
			const spinning = s.autoAnimate && !prefersReduced && !s.disabled;
			const steering = !!target && target.near > 0;
			if (!state.ready) {
				state.spot = restSpot();
				state.level = spinning ? 1 : s.idleIntensity;
				state.ready = true;
			}
			let diff = 0;
			if (spinning && !steering) state.spot = wrap(state.spot + (s.speed / TAU) * dt);
			else {
				diff = (steering ? target.spot : restSpot()) - state.spot;
				diff -= Math.round(diff);
				state.spot = wrap(state.spot + diff * (1 - Math.exp(-dt * 8)));
			}
			const level = spinning
				? 1
				: s.idleIntensity + (1 - s.idleIntensity) * (target ? target.near : 0);
			state.level += (level - state.level) * (1 - Math.exp(-dt * 7));
			state.press *= Math.exp(-dt * 5);
			draw(s);
			const settling =
				Math.abs(diff) > 0.0002 || Math.abs(level - state.level) > 0.001 || state.press > 0.002;
			if (settling || (spinning && !steering)) raf = requestAnimationFrame(frame);
			else last = 0;
		};

		const wake = () => {
			if (!raf && visible) raf = requestAnimationFrame(frame);
		};

		const measure = (entry?: ResizeObserverEntry) => {
			const box = entry?.borderBoxSize?.[0];
			view.width = Math.max(1, box ? box.inlineSize : button.offsetWidth);
			view.height = Math.max(1, box ? box.blockSize : button.offsetHeight);
			view.ratio = Math.min(window.devicePixelRatio || 1, 3);
			canvas.width = Math.max(1, Math.round((view.width + PAD * 2) * view.ratio));
			canvas.height = Math.max(1, Math.round((view.height + PAD * 2) * view.ratio));
			if (state.ready) draw(settingsRef.current);
			wake();
		};

		const onPointerMove = (event: PointerEvent) => {
			pointer.x = event.clientX;
			pointer.y = event.clientY;
			pointer.known = true;
			wake();
		};
		const onPointerDown = (event: PointerEvent) => {
			pointer.x = event.clientX;
			pointer.y = event.clientY;
			pointer.known = true;
			if (!settingsRef.current.disabled && !prefersReduced) state.press = 1;
			wake();
		};
		const onPointerEnd = (event: PointerEvent) => {
			if (event.pointerType === "mouse") return;
			pointer.known = false;
			wake();
		};
		const onPointerLeave = () => {
			pointer.known = false;
			wake();
		};
		const onMotionChange = () => {
			prefersReduced = reduceQuery?.matches ?? false;
			wake();
		};

		const resizeObserver = new ResizeObserver((entries) => measure(entries[entries.length - 1]));
		resizeObserver.observe(button);
		const intersection = new IntersectionObserver((entries) => {
			visible = entries.some((entry) => entry.isIntersecting);
			if (visible) {
				last = 0;
				wake();
			}
		});
		intersection.observe(button);
		window.addEventListener("pointermove", onPointerMove, { passive: true });
		window.addEventListener("pointerup", onPointerEnd, { passive: true });
		window.addEventListener("pointercancel", onPointerEnd, { passive: true });
		document.documentElement.addEventListener("pointerleave", onPointerLeave);
		button.addEventListener("pointerdown", onPointerDown);
		reduceQuery?.addEventListener("change", onMotionChange);
		measure();
		wakeRef.current = wake;

		return () => {
			cancelAnimationFrame(raf);
			wakeRef.current = null;
			resizeObserver.disconnect();
			intersection.disconnect();
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerup", onPointerEnd);
			window.removeEventListener("pointercancel", onPointerEnd);
			document.documentElement.removeEventListener("pointerleave", onPointerLeave);
			button.removeEventListener("pointerdown", onPointerDown);
			reduceQuery?.removeEventListener("change", onMotionChange);
			gl.deleteBuffer(buffer);
			gl.deleteVertexArray(vao);
			gl.deleteProgram(program);
			if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
		};
	}, []);

	function assignRef(node: HTMLElement | null) {
		elementRef.current = node;
		if (typeof ref === "function") ref(node);
		else if (ref) ref.current = node;
	}

	const classes = classNames(
		"group/button relative isolate inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-panel border border-transparent bg-button text-center text-on-button transition-[scale,opacity,background-color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-40 aria-busy:pointer-events-none aria-busy:opacity-60 motion-safe:not-disabled:not-aria-disabled:active:scale-[0.96] motion-safe:aria-busy:animate-pulse motion-reduce:transition-[opacity,background-color] motion-reduce:active:opacity-70",
		size === "small"
			? "min-h-8 px-4 py-1 text-data-small leading-[1.2] pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-[7px]"
			: "min-h-11 px-6 py-2 text-data leading-[1.2] max-[22.5rem]:px-5",
		hasArrow && (size === "small" ? "pe-3.5" : "pe-5.5 max-[22.5rem]:pe-4.5"),
		className,
	);

	const inner = (
		<>
			<canvas
				ref={canvasRef}
				aria-hidden="true"
				className="pointer-events-none absolute -inset-6 z-1 block h-[calc(100%+48px)] w-[calc(100%+48px)]"
			/>
			<span className="relative z-2 inline-flex items-center justify-center gap-[inherit]">
				{children}
				{hasArrow && (
					<ArrowUpRightGlyph
						className={classNames(
							size === "small" ? "size-3" : "size-3.5",
							"motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-(--ease-ui) motion-safe:group-hover/button:translate-x-[1.5px] motion-safe:group-hover/button:-translate-y-[1.5px]",
						)}
					/>
				)}
			</span>
		</>
	);

	if (href) {
		return (
			<Link
				ref={assignRef}
				data-slot="specular-button"
				href={href}
				className={classes}
				style={style}
				aria-disabled={isPending || undefined}
				target={rest.target}
				rel={rest.rel}
			>
				{inner}
			</Link>
		);
	}

	return (
		<button
			ref={assignRef}
			data-slot="specular-button"
			type={isPending ? "button" : type}
			disabled={disabled}
			aria-busy={isPending || undefined}
			aria-disabled={isPending || undefined}
			onClick={isPending ? undefined : onClick}
			className={classes}
			style={style}
			{...rest}
		>
			{inner}
		</button>
	);
}
