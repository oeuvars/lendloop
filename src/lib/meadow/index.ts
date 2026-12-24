import {
	LinearSRGBColorSpace,
	MathUtils,
	PerspectiveCamera,
	Scene,
	Vector2,
	Vector3,
	WebGLRenderer,
} from "three";
import { Atmosphere } from "./atmosphere";
import { displayColor } from "./color";
import {
	MEADOW_CAMERA,
	MEADOW_COLORS,
	MEADOW_MOTION,
	MEADOW_PLANTING,
	MEADOW_QUALITY,
	MEADOW_SUN,
} from "./constants";
import { Flora } from "./flora";
import type { FieldUniforms, MeadowMood, MeadowOptions, SurfaceSize } from "./types";

/**
 * A live tulip meadow on a canvas.
 * A departing meadow loses its petals as its progress grows. A returning one gets them back.
 */
export class Meadow {
	private readonly renderer: WebGLRenderer;
	private readonly scene = new Scene();
	private readonly camera = new PerspectiveCamera(
		MEADOW_CAMERA.FIELD_OF_VIEW,
		1,
		MEADOW_CAMERA.NEAR,
		MEADOW_CAMERA.FAR,
	);
	private readonly atmosphere: Atmosphere;
	private readonly flora: Flora;
	private readonly field: FieldUniforms;
	private readonly mood: MeadowMood;
	private readonly isStill: boolean;
	private readonly pointer = new Vector2(0, 0);
	private readonly gaze = new Vector2(0, 0);
	private size: SurfaceSize = { width: 1, height: 1 };
	private pixelRatio: number;
	private progress = 0;
	private frame = 0;
	private lastTime = 0;
	private measured = { frames: 0, seconds: 0 };

	constructor({ canvas, mood, isStill }: MeadowOptions) {
		this.mood = mood;
		this.isStill = isStill;
		this.renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
		this.renderer.outputColorSpace = LinearSRGBColorSpace;
		const haze = displayColor(MEADOW_COLORS.HAZE);
		this.renderer.setClearColor(0xffffff);
		this.pixelRatio = Math.min(window.devicePixelRatio, MEADOW_QUALITY.MAX_PIXEL_RATIO);

		const isDeparting = mood === "departing";
		this.field = {
			time: { value: 0 },
			windStrength: { value: MEADOW_MOTION.WIND_STRENGTH },
			gust: { value: 0 },
			windDirection: { value: new Vector2(...MEADOW_MOTION.WIND_DIRECTION).normalize() },
			growth: { value: isDeparting && !isStill ? 0 : 1 },
			shed: { value: isDeparting || isStill ? 0 : 1 },
			// Lost petals leave downwind, and come back from upwind.
			travel: { value: isDeparting ? MEADOW_MOTION.PETAL_TRAVEL : -MEADOW_MOTION.PETAL_TRAVEL },
			spread: { value: 1 },
			aspect: { value: 1 },
			touch: { value: new Vector3(0, 0, 0) },
			sunDirection: { value: new Vector3(...MEADOW_SUN.DIRECTION).normalize() },
			hazeColor: { value: haze },
		};
		this.flora = new Flora({
			field: this.field,
			isCompact: window.innerWidth <= MEADOW_PLANTING.COMPACT_WIDTH,
		});
		this.scene.add(this.flora.group);
		this.atmosphere = new Atmosphere(this.renderer);
	}

	/** Starts the animation, or draws one frame when the meadow is still. */
	start(): void {
		if (this.isStill) {
			this.draw();
			return;
		}
		if (this.frame) return;
		this.lastTime = performance.now();
		this.frame = requestAnimationFrame(this.advance);
	}

	stop(): void {
		cancelAnimationFrame(this.frame);
		this.frame = 0;
	}

	/** Moves the scroll story, from 0 at its start to 1 at its end. */
	scrollTo(progress: number): void {
		this.progress = MathUtils.clamp(progress, 0, 1);
		if (this.isStill) this.draw();
	}

	/** Reports the pointer in clip space, from -1 to 1 on both axes. */
	touch({ x, y }: { x: number; y: number }): void {
		const moved = Math.hypot(x - this.pointer.x, y - this.pointer.y);
		this.pointer.set(x, y);
		const { value } = this.field.touch;
		value.z = Math.min(1, value.z + moved * 2.2);
	}

	resize(size: SurfaceSize): void {
		if (size.width === 0 || size.height === 0) return;
		this.size = size;
		const aspect = size.width / size.height;
		this.camera.aspect = aspect;
		this.camera.updateProjectionMatrix();
		this.field.aspect.value = aspect;
		this.field.spread.value = MathUtils.clamp(
			aspect / MEADOW_CAMERA.COMPOSED_ASPECT,
			MEADOW_CAMERA.MIN_SPREAD,
			MEADOW_CAMERA.MAX_SPREAD,
		);
		this.applyPixelRatio();
		if (this.isStill) this.draw();
	}

	dispose(): void {
		this.stop();
		this.flora.dispose();
		this.atmosphere.dispose();
		this.renderer.dispose();
	}

	private readonly advance = (now: number): void => {
		const elapsed = (now - this.lastTime) / 1000;
		this.lastTime = now;
		const step = Math.min(elapsed, MEADOW_MOTION.MAX_STEP);
		this.measure(elapsed);

		this.field.time.value += step;
		this.field.growth.value = Math.min(1, this.field.growth.value + step / MEADOW_MOTION.GROWTH_DURATION);

		const { value: touch } = this.field.touch;
		const follow = 1 - Math.exp(-step * MEADOW_MOTION.TOUCH_FOLLOW);
		touch.x += (this.pointer.x - touch.x) * follow;
		touch.y += (this.pointer.y - touch.y) * follow;
		touch.z *= Math.exp(-step * MEADOW_MOTION.TOUCH_FADE);
		this.gaze.lerp(this.pointer, follow * 0.3);

		this.draw();
		this.frame = requestAnimationFrame(this.advance);
	};

	private draw(): void {
		const isPortrait = this.camera.aspect < 1;
		this.camera.position.set(
			this.gaze.x * MEADOW_CAMERA.PARALLAX_X,
			MEADOW_CAMERA.EYE_HEIGHT + this.gaze.y * MEADOW_CAMERA.PARALLAX_Y,
			MEADOW_CAMERA.DISTANCE,
		);
		this.camera.lookAt(
			this.gaze.x * MEADOW_CAMERA.PARALLAX_X * 0.35,
			MEADOW_CAMERA.TARGET_HEIGHT + (isPortrait ? MEADOW_CAMERA.PORTRAIT_TARGET_RISE : 0),
			0,
		);
		this.atmosphere.render(this.scene, this.camera, { wash: this.tellStory() });
	}

	/** Applies scroll progress to the petals and the gust, and gives the wash to draw. */
	private tellStory(): number {
		if (this.isStill) return 0;
		const { shed, gust } = this.field;
		if (this.mood === "departing") {
			const flown = MathUtils.clamp(this.progress / MEADOW_MOTION.SHED_END, 0, 1);
			shed.value = flown;
			gust.value = Math.sin(flown * Math.PI) * MEADOW_MOTION.GUST_STRENGTH;
			return MathUtils.smoothstep(this.progress, MEADOW_MOTION.WASH_START, 1);
		}
		shed.value = 1 - MathUtils.smoothstep(this.progress, 0.15, 1);
		gust.value = Math.sin(shed.value * Math.PI) * MEADOW_MOTION.GUST_STRENGTH * 0.7;
		return 1 - MathUtils.smoothstep(this.progress, 0, MEADOW_MOTION.RETURN_WASH_END);
	}

	/** Lowers the resolution when the device cannot keep up. */
	private measure(elapsed: number): void {
		this.measured.frames += 1;
		this.measured.seconds += elapsed;
		if (this.measured.frames < MEADOW_QUALITY.SAMPLE_FRAMES) return;
		const average = this.measured.seconds / this.measured.frames;
		this.measured = { frames: 0, seconds: 0 };
		if (average > MEADOW_QUALITY.SLOW_FRAME && this.pixelRatio > MEADOW_QUALITY.MIN_PIXEL_RATIO) {
			this.pixelRatio -= MEADOW_QUALITY.PIXEL_RATIO_STEP;
			this.applyPixelRatio();
		}
	}

	private applyPixelRatio(): void {
		const { width, height } = this.size;
		this.renderer.setPixelRatio(this.pixelRatio);
		this.renderer.setSize(width, height, false);
		this.atmosphere.resize({
			width: Math.floor(width * this.pixelRatio),
			height: Math.floor(height * this.pixelRatio),
		});
	}
}
