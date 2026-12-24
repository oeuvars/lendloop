import {
	DoubleSide,
	InstancedBufferAttribute,
	InstancedBufferGeometry,
	Mesh,
	PlaneGeometry,
	ShaderMaterial,
} from "three";
import { displayColor } from "../color";
import { MEADOW_COLORS, MEADOW_GLSL } from "../constants";
import type { Blade, FieldUniforms } from "../types";

/** Grass that the flowers stand in. */
export class Grass {
	readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;

	constructor(blades: Blade[], { field }: { field: FieldUniforms }) {
		const strip = new PlaneGeometry(1, 1, 1, 7);
		const geometry = new InstancedBufferGeometry();
		geometry.setAttribute("position", strip.getAttribute("position"));
		geometry.setIndex(strip.getIndex());

		const roots = new Float32Array(blades.flatMap(({ root }) => root));
		const forms = new Float32Array(blades.flatMap(({ height, width, heading, seed }) => [height, width, heading, seed]));
		geometry.setAttribute("root", new InstancedBufferAttribute(roots, 3));
		geometry.setAttribute("form", new InstancedBufferAttribute(forms, 4));
		geometry.instanceCount = blades.length;

		this.mesh = new Mesh(
			geometry,
			new ShaderMaterial({
				uniforms: {
					...field,
					baseColor: { value: displayColor(MEADOW_COLORS.GRASS_BASE) },
					tipColor: { value: displayColor(MEADOW_COLORS.GRASS_TIP) },
					dryColor: { value: displayColor(MEADOW_COLORS.GRASS_DRY) },
				},
				vertexShader: this.vertexShader(),
				fragmentShader: this.fragmentShader(),
				side: DoubleSide,
			}),
		);
		this.mesh.frustumCulled = false;
		strip.dispose();
	}

	dispose(): void {
		this.mesh.geometry.dispose();
		this.mesh.material.dispose();
	}

	private vertexShader(): string {
		return /* glsl */ `
			attribute vec3 root;
			attribute vec4 form;
			varying float along;
			varying float seed;
			varying vec3 worldPosition;
			${MEADOW_GLSL.NOISE}
			${MEADOW_GLSL.FIELD}

			void main() {
				along = position.y + 0.5;
				seed = form.w;
				float height = form.x * mix(0.2, 1.0, smoothstep(0.0, 0.7, growth));
				vec2 heading = vec2(cos(form.z), sin(form.z));
				vec2 bend = heading * (0.12 + form.w * 0.42) + windAt(root.xz) * 1.5
					+ touchAt(root + vec3(0.0, form.x, 0.0)) * 0.8;
				float curve = along * along;
				vec3 world = root;
				world.xz += bend * curve * height;
				world.y += height * along * (1.0 - 0.34 * dot(bend, bend) * curve);
				world.xz += vec2(-heading.y, heading.x) * position.x * form.y * (1.0 - 0.85 * curve);
				worldPosition = world;
				gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
			}
		`;
	}

	private fragmentShader(): string {
		return /* glsl */ `
			uniform vec3 baseColor;
			uniform vec3 tipColor;
			uniform vec3 dryColor;
			varying float along;
			varying float seed;
			varying vec3 worldPosition;
			${MEADOW_GLSL.LIGHT}

			void main() {
				vec3 color = mix(baseColor, tipColor, smoothstep(0.05, 0.85, along));
				color = mix(color, dryColor, step(0.66, seed) * 0.75);
				color *= 0.82 + 0.26 * fract(seed * 13.7);
				color = mix(color, hazeColor, 0.06 + 0.2 * along);
				gl_FragColor = vec4(hazed(color, length(cameraPosition - worldPosition)), 1.0);
			}
		`;
	}
}
