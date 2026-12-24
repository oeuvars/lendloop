import { CylinderGeometry, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { displayColor } from "../color";
import { MEADOW_COLORS, MEADOW_GLSL } from "../constants";
import type { FieldUniforms, Stalk } from "../types";
import { setStalkAttributes } from "./stalk-attributes";

/** Bending stems under every flower. */
export class Stems {
	readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;

	constructor(stalks: Stalk[], { field }: { field: FieldUniforms }) {
		const tube = new CylinderGeometry(1, 1, 1, 8, 26, true);
		const geometry = new InstancedBufferGeometry();
		geometry.setAttribute("position", tube.getAttribute("position"));
		geometry.setIndex(tube.getIndex());
		setStalkAttributes(geometry, stalks);

		this.mesh = new Mesh(
			geometry,
			new ShaderMaterial({
				uniforms: { ...field, stemColor: { value: displayColor(MEADOW_COLORS.STEM) } },
				vertexShader: this.vertexShader(),
				fragmentShader: this.fragmentShader(),
			}),
		);
		this.mesh.frustumCulled = false;
		tube.dispose();
	}

	dispose(): void {
		this.mesh.geometry.dispose();
		this.mesh.material.dispose();
	}

	private vertexShader(): string {
		return /* glsl */ `
			attribute vec3 root;
			attribute vec4 stalk;
			attribute vec2 trait;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying float along;
			${MEADOW_GLSL.NOISE}
			${MEADOW_GLSL.FIELD}

			void main() {
				along = position.y + 0.5;
				vec3 rooted = vec3(root.x * spread, root.yz);
				vec2 bend = stalk.yz + windAt(rooted.xz)
					+ touchAt(rooted + vec3(stalk.y, 1.0, stalk.z) * stalk.x);
				vec3 centre = stalkPoint(rooted, stalk.x, bend, trait.y, along);
				vec3 below = stalkPoint(rooted, stalk.x, bend, trait.y, along - 0.02);
				mat3 frame = frameAlong(normalize(centre - below + vec3(0.0, 1e-5, 0.0)));
				vec3 outward = frame * vec3(position.x, 0.0, position.z);
				float girth = mix(0.034, 0.027, along) * stalk.w * (1.0 + 0.5 * smoothstep(0.96, 1.0, along));
				worldNormal = outward;
				worldPosition = centre + outward * girth;
				gl_Position = projectionMatrix * viewMatrix * vec4(worldPosition, 1.0);
			}
		`;
	}

	private fragmentShader(): string {
		return /* glsl */ `
			uniform vec3 stemColor;
			varying vec3 worldNormal;
			varying vec3 worldPosition;
			varying float along;
			${MEADOW_GLSL.LIGHT}

			void main() {
				vec3 toEye = cameraPosition - worldPosition;
				float lit = max(dot(normalize(worldNormal), normalize(sunDirection)), 0.0);
				vec3 color = mix(stemColor * 0.86, stemColor * 1.1, along) + lit * vec3(0.3, 0.28, 0.18);
				gl_FragColor = vec4(hazed(color, length(toEye)), 1.0);
			}
		`;
	}
}
