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
import type { FieldUniforms, Leaf } from "../types";

/** Broad tulip leaves, folded along the middle and arching away from the stem. */
export class Leaves {
	readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;

	constructor(leaves: Leaf[], { field }: { field: FieldUniforms }) {
		const sheet = new PlaneGeometry(2, 1, 8, 20);
		const geometry = new InstancedBufferGeometry();
		geometry.setAttribute("position", sheet.getAttribute("position"));
		geometry.setIndex(sheet.getIndex());
		const attribute = (size: number, read: (leaf: Leaf) => number[]) =>
			new InstancedBufferAttribute(new Float32Array(leaves.flatMap(read)), size);
		geometry.setAttribute("root", attribute(3, ({ root }) => root));
		geometry.setAttribute("form", attribute(4, ({ length, width, heading, arch }) => [length, width, heading, arch]));
		geometry.setAttribute("seed", attribute(1, ({ seed }) => [seed]));
		geometry.instanceCount = leaves.length;

		this.mesh = new Mesh(
			geometry,
			new ShaderMaterial({
				uniforms: {
					...field,
					leafColor: { value: displayColor(MEADOW_COLORS.LEAF) },
					edgeColor: { value: displayColor(MEADOW_COLORS.LEAF_EDGE) },
				},
				vertexShader: this.vertexShader(),
				fragmentShader: this.fragmentShader(),
				side: DoubleSide,
			}),
		);
		this.mesh.frustumCulled = false;
		sheet.dispose();
	}

	dispose(): void {
		this.mesh.geometry.dispose();
		this.mesh.material.dispose();
	}

	private vertexShader(): string {
		return /* glsl */ `
			attribute vec3 root;
			attribute vec4 form;
			attribute float seed;
			varying vec2 surface;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying float character;
			${MEADOW_GLSL.NOISE}
			${MEADOW_GLSL.FIELD}

			vec3 leafPoint(vec2 at, vec2 push) {
				float along = at.y;
				vec2 heading = vec2(cos(form.z), sin(form.z));
				vec2 side = vec2(-heading.y, heading.x);
				// Always wider than nothing, so the normal at the tip stays defined.
				float broad = mix(0.4, 1.0, smoothstep(0.0, 0.4, along)) * pow(max(1.0 - pow(along, 2.2), 0.0), 0.85) + 0.02;
				float across = at.x * broad * form.y;
				float wave = sin(along * 7.0 + seed * 30.0 + at.x * 0.8) * 0.1 * at.x * broad * form.y;
				vec2 lean = heading * form.w + push;
				float bow = along * along;
				vec3 point = vec3(0.0, along * (1.0 - 0.32 * dot(lean, lean) * bow - 0.22 * form.w * bow * bow), 0.0) * form.x;
				point.xz += lean * bow * form.x + side * across;
				// The blade folds towards the stem.
				float fold = at.x * at.x * broad * form.y * mix(0.9, 0.3, along);
				point.xz -= heading * fold;
				point.y += fold * form.w * 0.6 + wave;
				return point;
			}

			void main() {
				vec2 at = vec2(position.x, position.y + 0.5);
				surface = at;
				character = seed;
				vec3 rooted = vec3(root.x * spread, root.yz);
				vec2 push = windAt(rooted.xz) * 0.55 + touchAt(rooted + vec3(0.0, form.x, 0.0)) * 0.5;
				vec3 local = leafPoint(at, push);
				vec3 sideways = leafPoint(at + vec2(0.03, 0.0), push) - local;
				vec3 upwards = leafPoint(at + vec2(0.0, 0.03), push) - local;
				worldNormal = normalize(cross(sideways, upwards));
				worldPosition = rooted + local * mix(0.15, 1.0, smoothstep(0.0, 0.75, growth));
				gl_Position = projectionMatrix * viewMatrix * vec4(worldPosition, 1.0);
			}
		`;
	}

	private fragmentShader(): string {
		return /* glsl */ `
			uniform vec3 leafColor;
			uniform vec3 edgeColor;
			varying vec2 surface;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying float character;
			${MEADOW_GLSL.NOISE}
			${MEADOW_GLSL.LIGHT}

			void main() {
				vec3 toEye = cameraPosition - worldPosition;
				vec3 normal = normalize(worldNormal);
				normal *= sign(dot(normal, toEye) + 1e-5);
				vec3 sun = normalize(sunDirection);

				float veins = noise(vec2(surface.x * 22.0 + character * 60.0, surface.y * 1.5));
				vec3 color = leafColor * (0.86 + 0.2 * character + 0.12 * (veins - 0.5));
				color = mix(color, edgeColor, smoothstep(0.75, 1.0, abs(surface.x)) * 0.35 + smoothstep(0.5, 1.0, surface.y) * 0.3);

				float through = max(-dot(normal, sun), 0.0);
				float onto = max(dot(normal, sun), 0.0);
				vec3 lit = color * (0.7 + 0.16 * normal.y + 0.42 * through) + edgeColor * through * through * 0.25;
				lit += vec3(0.95, 1.0, 0.94) * onto * 0.22;
				float rim = pow(1.0 - abs(dot(normal, normalize(toEye))), 3.0);
				lit = mix(lit, edgeColor, rim * 0.3);
				gl_FragColor = vec4(hazed(lit, length(toEye)), 1.0);
			}
		`;
	}
}
