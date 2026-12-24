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
import type { FieldUniforms, Stalk } from "../types";
import type { Planting } from "./planting";
import { setStalkAttributes } from "./stalk-attributes";

/** The petals of every tulip, drawn in one call and able to leave their flower. */
export class Petals {
	readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;

	constructor(
		tulips: Stalk[],
		{ field, planting, segments }: { field: FieldUniforms; planting: Planting; segments: [number, number] },
	) {
		const sheet = new PlaneGeometry(2, 1, ...segments);
		const geometry = new InstancedBufferGeometry();
		geometry.setAttribute("position", sheet.getAttribute("position"));
		geometry.setIndex(sheet.getIndex());

		const petals = tulips.flatMap((tulip) => {
			const turn = planting.between(0, Math.PI * 2);
			return [0, 1, 2, 3, 4, 5].map((order) => ({
				tulip,
				turn: turn + (order * Math.PI) / 3 + planting.between(-0.07, 0.07),
				// Three petals form the cup from inside, and three wrap around them.
				inner: order % 2,
				seed: planting.between(0, 1),
				release: planting.between(0, 1),
			}));
		});
		setStalkAttributes(geometry, petals.map(({ tulip }) => tulip));
		geometry.setAttribute(
			"petal",
			new InstancedBufferAttribute(
				new Float32Array(petals.flatMap(({ turn, inner, seed, release }) => [turn, inner, seed, release])),
				4,
			),
		);

		this.mesh = new Mesh(
			geometry,
			new ShaderMaterial({
				uniforms: {
					...field,
					petalColor: { value: displayColor(MEADOW_COLORS.PETAL) },
					edgeColor: { value: displayColor(MEADOW_COLORS.PETAL_EDGE) },
					flameColor: { value: displayColor(MEADOW_COLORS.PETAL_FLAME) },
					footColor: { value: displayColor(MEADOW_COLORS.PETAL_FOOT) },
					budColor: { value: displayColor(MEADOW_COLORS.BUD) },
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
			attribute vec4 stalk;
			attribute vec3 facing;
			attribute vec2 trait;
			attribute vec4 petal;
			uniform float shed;
			uniform float travel;
			varying vec2 surface;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying vec3 character;
			${MEADOW_GLSL.NOISE}
			${MEADOW_GLSL.FIELD}

			vec3 petalPoint(vec2 at, float open, float breeze) {
				float along = at.y;
				float inner = petal.y;
				float seed = petal.z * 57.0;

				// The cup fills out quickly from its foot, then closes or flares towards the tips.
				float filled = 1.0 - pow(1.0 - min(along / 0.44, 1.0), 2.0);
				float radius = 0.04 + mix(0.27, 0.4, open) * sqrt(filled);
				float upper = max(along - 0.44, 0.0) / 0.56;
				radius += mix(-0.235, 0.09, open) * upper * upper;

				// Always wider than nothing, so the normal at the tip stays defined.
				float broad = mix(0.6, 1.0, smoothstep(0.0, 0.4, along)) * pow(max(1.0 - pow(along, 3.4), 0.0), 0.72) + 0.015;
				float side = at.x * broad;

				float folds = (noise(vec2(side * 3.0 + seed, along * 2.0 + seed)) - 0.5) * 0.13
					+ (noise(vec2(side * 9.0 + seed, along * 2.6)) - 0.5) * 0.035;
				float crease = exp(-side * side * 40.0) * sin(min(along, 1.0) * 3.14159) * 0.022;
				float lifted = side * side * mix(0.05, -0.03, inner) * along;
				float flutter = sin(time * 2.7 + side * 3.0 + seed) * breeze * 0.16;
				radius += (folds * mix(0.4, 1.0, open) + flutter) * along * along + lifted - crease;
				radius *= mix(1.0, 0.9, inner);

				float rise = along * mix(1.0, 1.06, inner) * mix(1.14, 1.04, open) * (1.0 + 0.06 * (petal.z - 0.5));
				float angle = petal.x + side * 1.13;
				return vec3(cos(angle) * radius, rise, sin(angle) * radius);
			}

			mat3 tumble(vec3 axis, float angle) {
				float c = cos(angle);
				float s = sin(angle);
				vec3 t = axis * (1.0 - c);
				return mat3(
					t.x * axis + vec3(c, s * axis.z, -s * axis.y),
					t.y * axis + vec3(-s * axis.z, c, s * axis.x),
					t.z * axis + vec3(s * axis.y, -s * axis.x, c)
				);
			}

			void main() {
				vec2 at = vec2(position.x, position.y + 0.5);
				surface = at;
				character = vec3(petal.yz, trait.x);

				vec3 rooted = vec3(root.x * spread, root.yz);
				float height = stalk.x;
				vec2 wind = windAt(rooted.xz);
				vec3 restingHead = rooted + vec3(stalk.y, 1.0, stalk.z) * height;
				vec2 pressed = touchAt(restingHead);
				vec2 bend = stalk.yz + wind + pressed;
				vec3 head = stalkPoint(rooted, height, bend, trait.y, 1.0);

				// Flowers open a little after their stem has grown.
				float open = smoothstep(0.35 + trait.y * 0.25, 1.0, growth);
				open = clamp(open * trait.x + length(pressed) * 0.3, 0.0, 1.12);
				float breeze = length(wind);
				vec3 local = petalPoint(at, open, breeze);
				vec3 sideways = petalPoint(at + vec2(0.02, 0.0), open, breeze) - local;
				vec3 upwards = petalPoint(at + vec2(0.0, 0.02), open, breeze) - local;
				vec3 normal = normalize(cross(sideways, upwards));

				mat3 frame = frameAlong(normalize(facing + vec3(wind.x + pressed.x, 0.0, wind.y + pressed.y) * 1.5));
				float size = stalk.w * mix(0.25, 1.0, smoothstep(0.1, 0.9, growth));
				vec3 fromHead = frame * local * size;
				normal = frame * normal;

				float flight = clamp((shed * 1.45 - petal.w) / 0.45, 0.0, 1.0);
				float distance = flight * flight;
				vec3 pivot = frame * vec3(cos(petal.x) * 0.36, 0.5, sin(petal.x) * 0.36) * size;
				vec3 axis = normalize(vec3(hash(petal.zw) - 0.5, hash(petal.wz) - 0.3, hash(petal.zz) - 0.5));
				mat3 turned = tumble(axis, flight * (5.0 + petal.z * 9.0));
				fromHead = turned * (fromHead - pivot) + pivot;
				normal = turned * normal;
				fromHead.xz += windDirection * distance * travel * (0.8 + petal.z * 0.5);
				fromHead.y += flight * (0.35 + petal.z * 1.1) + sin(flight * 7.0 + petal.z * 20.0) * 0.16 * flight;
				fromHead.z += sin(flight * 5.0 + petal.w * 30.0) * 0.5 * flight;

				vec3 world = head + fromHead;
				worldNormal = normal;
				worldPosition = world;
				gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
			}
		`;
	}

	private fragmentShader(): string {
		return /* glsl */ `
			uniform vec3 petalColor;
			uniform vec3 edgeColor;
			uniform vec3 flameColor;
			uniform vec3 footColor;
			uniform vec3 budColor;
			varying vec2 surface;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying vec3 character;
			${MEADOW_GLSL.NOISE}
			${MEADOW_GLSL.LIGHT}

			void main() {
				vec3 toEye = cameraPosition - worldPosition;
				float distanceToEye = length(toEye);
				vec3 normal = normalize(worldNormal);
				// Normals point into the cup.
				float inside = step(0.0, dot(normal, toEye));
				normal *= inside * 2.0 - 1.0;
				vec3 sun = normalize(sunDirection);

				float seed = character.y * 90.0;
				float veins = noise(vec2(surface.x * 34.0 + seed, surface.y * 1.8));
				float mottle = noise(vec2(surface.x * 5.0 + seed, surface.y * 4.0));

				float flame = exp(-pow(surface.x * 1.9, 2.0)) * smoothstep(0.02, 0.4, surface.y)
					* (1.0 - smoothstep(0.55, 0.98, surface.y + (veins - 0.5) * 0.3));
				vec3 color = mix(petalColor, flameColor, flame * 0.62);
				float rimmed = max(smoothstep(0.5, 1.0, abs(surface.x)), smoothstep(0.62, 1.0, surface.y + (mottle - 0.5) * 0.25));
				color = mix(color, edgeColor, rimmed * 0.62);
				color = mix(footColor, color, smoothstep(-0.02, 0.17, surface.y + (veins - 0.5) * 0.12));
				color = mix(color, budColor, (1.0 - smoothstep(0.02, 0.3, character.z)) * smoothstep(0.75, 0.15, surface.y + (veins - 0.5) * 0.4) * 0.8);
				color *= 0.95 + 0.08 * character.y;
				color *= 0.96 + 0.08 * veins;
				// Light sinks as it goes down into the cup.
				color *= mix(vec3(1.0), mix(vec3(0.84, 0.66, 0.74), vec3(1.0), smoothstep(0.1, 0.95, surface.y)), inside);

				float through = max(-dot(normal, sun), 0.0);
				float onto = max(dot(normal, sun), 0.0);
				float sky = 0.5 + 0.5 * normal.y;
				vec3 lit = color * (0.7 + 0.18 * sky + 0.42 * through);
				lit += edgeColor * through * through * 0.2;
				lit += vec3(1.0, 0.94, 0.76) * onto * 0.22;

				float rim = pow(1.0 - abs(dot(normal, normalize(toEye))), 3.0);
				lit = mix(lit, edgeColor * 1.08, rim * 0.4);
				gl_FragColor = vec4(hazed(lit, distanceToEye), 1.0);
			}
		`;
	}
}
