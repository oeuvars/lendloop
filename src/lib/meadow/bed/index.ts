import { Group, LinearSRGBColorSpace, MathUtils, OrthographicCamera, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { displayColor } from "../color";
import { MEADOW_BED, MEADOW_COLORS, MEADOW_MOTION, MEADOW_QUALITY, MEADOW_SUN } from "../constants";
import { Centres } from "../flora/centres";
import { Grass } from "../flora/grass";
import { Leaves } from "../flora/leaves";
import { Petals } from "../flora/petals";
import { Planting } from "../flora/planting";
import { Stems } from "../flora/stems";
import type { BedLayout, BedOptions, BedSlot, Blade, FieldUniforms, Stalk } from "../types";

/** Tulips planted at given spots of a page, bare where a slot has no bloom. */
export class Bed {
	private readonly renderer: WebGLRenderer;
	private readonly scene = new Scene();
	private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, MEADOW_BED.CAMERA_DISTANCE * 2);
	private readonly field: FieldUniforms;
	private readonly isStill: boolean;
	private readonly pointer = new Vector2(0, 0);
	private plants: (Centres | Grass | Leaves | Petals | Stems)[] = [];
	private frame = 0;
	private lastTime = 0;

	constructor({ canvas, isStill }: BedOptions) {
		this.isStill = isStill;
		this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
		this.renderer.outputColorSpace = LinearSRGBColorSpace;
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MEADOW_QUALITY.MAX_PIXEL_RATIO));
		this.field = {
			time: { value: 0 },
			windStrength: { value: MEADOW_BED.WIND_STRENGTH },
			gust: { value: 0 },
			windDirection: { value: new Vector2(...MEADOW_MOTION.WIND_DIRECTION).normalize() },
			growth: { value: isStill ? 1 : 0 },
			shed: { value: 0 },
			travel: { value: 0 },
			spread: { value: 1 },
			aspect: { value: 1 },
			touch: { value: new Vector3(0, 0, 0) },
			sunDirection: { value: new Vector3(...MEADOW_SUN.DIRECTION).normalize() },
			hazeColor: { value: displayColor(MEADOW_COLORS.HAZE) },
		};
	}

	/** Replaces every plant with one tulip per slot. */
	plant({ width, height, spacing, slots }: BedLayout): void {
		if (width === 0 || height === 0) return;
		const unit = Math.min(MEADOW_BED.UNIT, spacing * MEADOW_BED.UNIT_PER_SPACING);
		this.renderer.setSize(width, height, false);
		this.camera.left = -width / 2 / unit;
		this.camera.right = width / 2 / unit;
		this.camera.top = height / 2 / unit;
		this.camera.bottom = -height / 2 / unit;
		this.camera.position.set(width / 2 / unit, -height / 2 / unit, MEADOW_BED.CAMERA_DISTANCE);
		this.camera.updateProjectionMatrix();
		this.field.aspect.value = width / height;

		this.clear();
		const planting = new Planting(MEADOW_BED.SEED);
		const tulips = slots.map((slot) => this.makeTulip(slot, { planting, unit }));
		const blooming = tulips.filter((_tulip, index) => slots[index].isInBloom);
		const { field } = this;
		const reach = (spacing / unit) * MEADOW_BED.TURF_REACH;
		this.plants = [
			new Grass(tulips.flatMap((tulip) => this.makeTurf(tulip, { planting, reach })), { field }),
			new Leaves(tulips.flatMap((tulip) => planting.leavesUnder(tulip)), { field }),
			new Stems(tulips, { field }),
			new Petals(blooming, { field, planting, segments: [24, 28] }),
			new Centres(tulips, { field }),
		];
		this.scene.add(new Group().add(...this.plants.map(({ mesh }) => mesh)));
		if (!this.frame) this.draw();
	}

	start(): void {
		if (this.isStill || this.frame) return;
		this.lastTime = performance.now();
		this.frame = requestAnimationFrame(this.advance);
	}

	stop(): void {
		cancelAnimationFrame(this.frame);
		this.frame = 0;
	}

	/** Reports the pointer in clip space, from -1 to 1 on both axes. */
	touch({ x, y }: { x: number; y: number }): void {
		const { value } = this.field.touch;
		value.z = Math.min(1, value.z + Math.hypot(x - this.pointer.x, y - this.pointer.y) * 3);
		this.pointer.set(x, y);
	}

	dispose(): void {
		this.stop();
		this.clear();
		this.renderer.dispose();
	}

	private makeTulip({ x, y }: BedSlot, { planting, unit }: { planting: Planting; unit: number }): Stalk {
		return {
			root: [x / unit, -y / unit, 0],
			height: planting.between(...MEADOW_BED.STEM_HEIGHT),
			lean: [planting.between(-0.1, 0.1), 0],
			facing: [planting.between(-0.22, 0.22), 1, planting.between(0.05, 0.25)],
			scale: planting.between(...MEADOW_BED.FLOWER_SCALE),
			openness: planting.between(...MEADOW_BED.OPENNESS),
			seed: planting.between(0, 1),
		};
	}

	/** Grass that is thickest and tallest at the foot of the tulip. */
	private makeTurf({ root: [x, y] }: Stalk, { planting, reach }: { planting: Planting; reach: number }): Blade[] {
		return Array.from({ length: MEADOW_BED.BLADES_PER_TULIP }, () => {
			const offset = (planting.between(-1, 1) + planting.between(-1, 1)) / 2;
			const depth = planting.between(-1, 1);
			return {
				root: [x + offset * reach, y - depth * 0.05, depth * 0.4],
				height: planting.between(...MEADOW_BED.BLADE_HEIGHT) * (1 - 0.6 * Math.abs(offset)),
				width: planting.between(...MEADOW_BED.BLADE_WIDTH),
				heading: planting.between(0, Math.PI * 2),
				seed: planting.between(0, 1),
			};
		});
	}

	private clear(): void {
		for (const plant of this.plants) plant.dispose();
		this.plants = [];
		this.scene.clear();
	}

	private readonly advance = (now: number): void => {
		const step = Math.min((now - this.lastTime) / 1000, MEADOW_MOTION.MAX_STEP);
		this.lastTime = now;
		const { time, growth, touch } = this.field;
		time.value += step;
		growth.value = Math.min(1, growth.value + step / MEADOW_BED.GROWTH_DURATION);
		const follow = 1 - Math.exp(-step * MEADOW_MOTION.TOUCH_FOLLOW);
		touch.value.x = MathUtils.lerp(touch.value.x, this.pointer.x, follow);
		touch.value.y = MathUtils.lerp(touch.value.y, this.pointer.y, follow);
		touch.value.z *= Math.exp(-step * MEADOW_MOTION.TOUCH_FADE);
		this.draw();
		this.frame = requestAnimationFrame(this.advance);
	};

	private draw(): void {
		this.renderer.render(this.scene, this.camera);
	}
}
