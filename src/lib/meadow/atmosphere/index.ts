import {
	DepthTexture,
	HalfFloatType,
	LinearFilter,
	LinearMipmapLinearFilter,
	Mesh,
	OrthographicCamera,
	type PerspectiveCamera,
	PlaneGeometry,
	Scene,
	ShaderMaterial,
	UnsignedIntType,
	Vector2,
	WebGLRenderTarget,
	type WebGLRenderer,
} from "three";
import { displayColor } from "../color";
import { MEADOW_CAMERA, MEADOW_COLORS, MEADOW_FINISH, MEADOW_GLSL, MEADOW_QUALITY } from "../constants";

/** Turns the drawn plants into a soft, sunlit picture: focus, glow, paper and wash. */
export class Atmosphere {
	private readonly drawn: WebGLRenderTarget;
	private readonly focused: WebGLRenderTarget;
	private readonly focus: ShaderMaterial;
	private readonly finish: ShaderMaterial;
	private readonly sheet: Mesh;
	private readonly stage = new Scene();
	private readonly eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

	constructor(private readonly renderer: WebGLRenderer) {
		this.drawn = new WebGLRenderTarget(1, 1, {
			type: HalfFloatType,
			samples: MEADOW_QUALITY.SAMPLES,
			depthTexture: new DepthTexture(1, 1, UnsignedIntType),
		});
		this.focused = new WebGLRenderTarget(1, 1, {
			type: HalfFloatType,
			depthBuffer: false,
			generateMipmaps: true,
			minFilter: LinearMipmapLinearFilter,
			magFilter: LinearFilter,
		});
		this.focus = new ShaderMaterial({
			uniforms: {
				picture: { value: this.drawn.texture },
				depth: { value: this.drawn.depthTexture },
				size: { value: new Vector2(1, 1) },
			},
			vertexShader: this.sheetShader(),
			fragmentShader: this.focusShader(),
			depthTest: false,
			depthWrite: false,
		});
		this.finish = new ShaderMaterial({
			uniforms: {
				picture: { value: this.focused.texture },
				size: { value: new Vector2(1, 1) },
				wash: { value: 0 },
				skyColor: { value: displayColor(MEADOW_COLORS.SKY_TOP) },
				paperColor: { value: displayColor(MEADOW_COLORS.PAPER) },
			},
			vertexShader: this.sheetShader(),
			fragmentShader: this.finishShader(),
			depthTest: false,
			depthWrite: false,
		});
		this.sheet = new Mesh(new PlaneGeometry(2, 2), this.focus);
		this.stage.add(this.sheet);
	}

	resize({ width, height }: { width: number; height: number }): void {
		this.drawn.setSize(width, height);
		this.focused.setSize(width, height);
		this.focus.uniforms.size.value.set(width, height);
		this.finish.uniforms.size.value.set(width, height);
	}

	/** Draws the scene and finishes it. Wash runs from 0, clear, to 1, blank paper. */
	render(scene: Scene, camera: PerspectiveCamera, { wash }: { wash: number }): void {
		this.finish.uniforms.wash.value = wash;
		this.renderer.setRenderTarget(this.drawn);
		this.renderer.render(scene, camera);
		this.pass(this.focus, this.focused);
		this.pass(this.finish, null);
	}

	dispose(): void {
		this.drawn.depthTexture?.dispose();
		this.drawn.dispose();
		this.focused.dispose();
		this.focus.dispose();
		this.finish.dispose();
		this.sheet.geometry.dispose();
	}

	private pass(material: ShaderMaterial, target: WebGLRenderTarget | null): void {
		this.sheet.material = material;
		this.renderer.setRenderTarget(target);
		this.renderer.render(this.stage, this.eye);
	}

	private sheetShader(): string {
		return /* glsl */ `
			varying vec2 at;
			void main() {
				at = uv;
				gl_Position = vec4(position.xy, 0.0, 1.0);
			}
		`;
	}

	private focusShader(): string {
		return /* glsl */ `
			uniform sampler2D picture;
			uniform sampler2D depth;
			uniform vec2 size;
			varying vec2 at;

			float distanceAt(vec2 point) {
				float near = ${MEADOW_CAMERA.NEAR.toFixed(3)};
				float far = ${MEADOW_CAMERA.FAR.toFixed(3)};
				float stored = texture2D(depth, point).x;
				return near * far / (far - stored * (far - near));
			}

			float blurAt(float away) {
				float offset = (away - ${MEADOW_CAMERA.DISTANCE.toFixed(3)}) / away;
				float behind = clamp((offset - 0.08) * ${MEADOW_FINISH.FAR_BLUR.toFixed(3)}, 0.0, 0.62);
				float front = clamp((-offset - 0.12) * ${MEADOW_FINISH.NEAR_BLUR.toFixed(3)}, 0.0, 1.0);
				return max(behind, front);
			}

			void main() {
				float radius = size.y * ${MEADOW_FINISH.BLUR_RADIUS.toFixed(4)};
				float ownDistance = distanceAt(at);
				float ownBlur = blurAt(ownDistance) * radius;
				vec3 total = texture2D(picture, at).rgb;
				float weight = 1.0;
				float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;

				for (int tap = 0; tap < 44; tap += 1) {
					float reach = sqrt((float(tap) + 0.5) / 44.0) * radius;
					float angle = float(tap) * 2.3999632 + turn;
					vec2 point = at + vec2(cos(angle), sin(angle)) * reach / size;
					float otherDistance = distanceAt(point);
					float otherBlur = blurAt(otherDistance) * radius;
					// Something sharp must not bleed into the blur behind it.
					if (otherDistance > ownDistance) otherBlur = min(otherBlur, ownBlur * 1.6);
					float share = smoothstep(reach - 1.0, reach + 1.0, otherBlur);
					total += texture2D(picture, point).rgb * share;
					weight += share;
				}
				gl_FragColor = vec4(total / weight, 1.0);
			}
		`;
	}

	private finishShader(): string {
		return /* glsl */ `
			uniform sampler2D picture;
			uniform vec2 size;
			uniform float wash;
			uniform vec3 skyColor;
			uniform vec3 paperColor;
			varying vec2 at;
			${MEADOW_GLSL.NOISE}

			vec3 glowAt(vec2 point) {
				vec3 glow = vec3(0.0);
				for (int tap = 0; tap < 6; tap += 1) {
					float angle = float(tap) * 1.0471976 + 0.4;
					vec2 offset = vec2(cos(angle) * size.y / size.x, sin(angle)) * 0.022;
					glow += textureLod(picture, point + offset, 4.0).rgb;
				}
				return glow / 6.0;
			}

			void main() {
				vec2 paper = at * size / size.y;
				vec2 bleed = vec2(noise(paper * 90.0), noise(paper * 90.0 + 40.0)) - 0.5;
				vec2 point = at + bleed * 0.0011;

				vec2 outward = (at - 0.5) * dot(at - 0.5, at - 0.5) * ${(MEADOW_FINISH.FRINGE * 4).toFixed(5)};
				vec3 color = vec3(
					texture2D(picture, point + outward).r,
					texture2D(picture, point).g,
					texture2D(picture, point - outward).b
				);

				vec3 glow = glowAt(at);
				color = mix(color, 1.0 - (1.0 - color) * (1.0 - glow * 0.5), ${MEADOW_FINISH.GLOW.toFixed(3)});
				color *= mix(vec3(1.0), skyColor, smoothstep(0.72, 1.05, at.y) * 0.9);

				float texture = noise(paper * 420.0) * 0.6 + noise(paper * 160.0) * 0.4 - 0.5;
				color += texture * ${MEADOW_FINISH.GRAIN.toFixed(3)};

				// Light floods the pale areas first, and the petals last.
				float lightness = dot(color, vec3(0.3, 0.59, 0.11));
				float flood = smoothstep(0.0, 1.0, wash * 2.0 - (1.0 - lightness) * 1.2 * (1.0 - wash));
				color = mix(color + wash * 0.25, paperColor, flood);
				gl_FragColor = vec4(min(color, vec3(1.0)), 1.0);
			}
		`;
	}
}
