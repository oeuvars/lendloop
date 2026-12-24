import {
	BufferAttribute,
	type BufferGeometry,
	CapsuleGeometry,
	CylinderGeometry,
	InstancedBufferGeometry,
	LatheGeometry,
	Mesh,
	ShaderMaterial,
	Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { displayColor } from "../color";
import { MEADOW_COLORS, MEADOW_GLSL } from "../constants";
import type { FieldUniforms, Stalk } from "../types";
import { setStalkAttributes } from "./stalk-attributes";

/** The pistil and six stamens inside each tulip, left standing when the petals fly. */
export class Centres {
	readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;

	constructor(tulips: Stalk[], { field }: { field: FieldUniforms }) {
		const shape = this.makeShape();
		const geometry = new InstancedBufferGeometry();
		geometry.setAttribute("position", shape.getAttribute("position"));
		geometry.setAttribute("normal", shape.getAttribute("normal"));
		geometry.setAttribute("shade", shape.getAttribute("shade"));
		geometry.setIndex(shape.getIndex());
		setStalkAttributes(geometry, tulips);

		this.mesh = new Mesh(
			geometry,
			new ShaderMaterial({
				uniforms: { ...field, centreColor: { value: displayColor(MEADOW_COLORS.CENTRE) } },
				vertexShader: this.vertexShader(),
				fragmentShader: this.fragmentShader(),
			}),
		);
		this.mesh.frustumCulled = false;
		shape.dispose();
	}

	dispose(): void {
		this.mesh.geometry.dispose();
		this.mesh.material.dispose();
	}

	private makeShape(): BufferGeometry {
		const outline = [[0.001, 0], [0.055, 0.01], [0.075, 0.12], [0.06, 0.32], [0.105, 0.36], [0.09, 0.4], [0.001, 0.38]];
		const pistil = new LatheGeometry(outline.map(([radius, height]) => new Vector2(radius, height)), 12);
		const stamens = Array.from({ length: 6 }, (_unused, order) => {
			const filament = new CylinderGeometry(0.01, 0.014, 0.22, 5, 1, true);
			filament.translate(0, 0.11, 0);
			const anther = new CapsuleGeometry(0.024, 0.11, 3, 6);
			anther.translate(0, 0.28, 0);
			const stamen = this.merged([this.shaded(filament, 1.2), this.shaded(anther, 0.42)]);
			stamen.rotateZ(-0.34);
			stamen.translate(0.05, 0.01, 0);
			stamen.rotateY((order * Math.PI) / 3);
			return stamen;
		});
		return this.merged([this.shaded(pistil, 1.1), ...stamens]);
	}

	private shaded(geometry: BufferGeometry, shade: number): BufferGeometry {
		const { count } = geometry.getAttribute("position");
		geometry.setAttribute("shade", new BufferAttribute(new Float32Array(count).fill(shade), 1));
		geometry.deleteAttribute("uv");
		return geometry;
	}

	private merged(parts: BufferGeometry[]): BufferGeometry {
		const whole = mergeGeometries(parts);
		for (const part of parts) part.dispose();
		return whole;
	}

	private vertexShader(): string {
		return /* glsl */ `
			attribute float shade;
			attribute vec3 root;
			attribute vec4 stalk;
			attribute vec3 facing;
			attribute vec2 trait;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying float tone;
			${MEADOW_GLSL.NOISE}
			${MEADOW_GLSL.FIELD}

			void main() {
				tone = shade;
				vec3 rooted = vec3(root.x * spread, root.yz);
				vec2 wind = windAt(rooted.xz);
				vec2 pressed = touchAt(rooted + vec3(stalk.y, 1.0, stalk.z) * stalk.x);
				vec3 end = stalkPoint(rooted, stalk.x, stalk.yz + wind + pressed, trait.y, 1.0);
				vec2 pushed = (wind + pressed) * 1.5;
				mat3 frame = frameAlong(normalize(facing + vec3(pushed.x, 0.0, pushed.y)));
				worldNormal = frame * normal;
				worldPosition = end + frame * position * stalk.w * smoothstep(0.2, 0.9, growth);
				gl_Position = projectionMatrix * viewMatrix * vec4(worldPosition, 1.0);
			}
		`;
	}

	private fragmentShader(): string {
		return /* glsl */ `
			uniform vec3 centreColor;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying float tone;
			${MEADOW_GLSL.LIGHT}

			void main() {
				vec3 toEye = cameraPosition - worldPosition;
				vec3 normal = normalize(worldNormal);
				float lit = max(dot(normal, normalize(sunDirection)), 0.0);
				float rim = pow(1.0 - abs(dot(normal, normalize(toEye))), 2.5);
				vec3 color = centreColor * tone * (0.82 + 0.25 * normal.y);
				color += (lit * 0.3 + rim * 0.3) * vec3(1.0, 0.95, 0.76);
				gl_FragColor = vec4(hazed(color, length(toEye)), 1.0);
			}
		`;
	}
}
