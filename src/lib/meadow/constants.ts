/**
 * Display colours of the meadow, written as sRGB hex and used without conversion.
 */
export const MEADOW_COLORS = {
	/** Body of a petal. */
	PETAL: "#ee7fab",
	/** Rim of a petal, where light passes through. */
	PETAL_EDGE: "#ffc6da",
	/** Streak up the middle of a petal. */
	PETAL_FLAME: "#d4447f",
	/** Foot of a petal, where it meets the stem. */
	PETAL_FOOT: "#e6dfa6",
	/** Closed petals that have not coloured yet. */
	BUD: "#a5cb74",
	/** Pistil and stamens inside a flower. */
	CENTRE: "#a9b26c",
	/** Flower stems. */
	STEM: "#8fae72",
	/** Broad tulip leaves. */
	LEAF: "#74a56b",
	/** Leaf rims and tips, where light passes through. */
	LEAF_EDGE: "#c9dba4",
	/** Grass at the ground. */
	GRASS_BASE: "#84b04f",
	/** Grass at the tips. */
	GRASS_TIP: "#dfeb9c",
	/** Pale blades scattered through the grass. */
	GRASS_DRY: "#d3dd8e",
	/** Colour that distance fades into. */
	HAZE: "#fefdfb",
	/** Tint at the top of the sky. */
	SKY_TOP: "#eef0e4",
	/** Page colour that the scene washes out to. */
	PAPER: "#faf8f7",
} as const;

/**
 * Camera placement and lens.
 */
export const MEADOW_CAMERA = {
	/** Vertical field of view (in degrees). */
	FIELD_OF_VIEW: 32,
	/** Nearest drawn distance. */
	NEAR: 0.5,
	/** Farthest drawn distance. */
	FAR: 40,
	/** Eye height above the scene origin. */
	EYE_HEIGHT: 0.7,
	/** Distance from the main row of flowers, which is also the focus distance. */
	DISTANCE: 5.2,
	/** Height the camera looks at. */
	TARGET_HEIGHT: 1.1,
	/** Extra target height on portrait screens, which keeps the flowers below the text. */
	PORTRAIT_TARGET_RISE: 0.74,
	/** Sideways camera travel that follows the pointer. */
	PARALLAX_X: 0.28,
	/** Vertical camera travel that follows the pointer. */
	PARALLAX_Y: 0.09,
	/** Aspect ratio the flower positions were composed for. */
	COMPOSED_ASPECT: 1.6,
	/** Narrowest horizontal squeeze applied to flower positions. */
	MIN_SPREAD: 0.4,
	/** Widest horizontal stretch applied to flower positions. */
	MAX_SPREAD: 1.35,
} as const;

/**
 * How many plants grow, and where.
 */
export const MEADOW_PLANTING = {
	/** Seed of the repeatable layout. */
	SEED: 20261225,
	/** Height of the ground plane. */
	GROUND: -0.58,
	/** Small tulips scattered behind the main row. */
	DISTANT_TULIPS: 120,
	/** Tulips that are still closed. */
	BUDS: 20,
	/** Leaves at the foot of a tulip in the main rows. */
	LEAVES_PER_TULIP: 3,
	/** Leaves that grow between the flowers. */
	LOOSE_LEAVES: 70,
	/** Grass blades on wide screens. */
	GRASS_BLADES: 17000,
	/** Grass blades on small screens. */
	GRASS_BLADES_COMPACT: 8000,
	/** Surface width at or below which a screen counts as small (in CSS pixels). */
	COMPACT_WIDTH: 760,
} as const;

/**
 * Hand-placed tulips, composed so the middle of the frame stays clear for text.
 * Each entry is x, flower foot height, z, scale, openness, then the direction the flower points.
 */
export const FEATURED_TULIPS = [
	[-1.7, 1.3, -0.1, 0.57, 0.75, -0.17, 1, 0.17],
	[-1.18, 0.59, 0.15, 0.43, 0.45, 0.23, 1, 0.2],
	[-2.2, 0.48, -0.5, 0.39, 0.55, -0.06, 1, 0.12],
	[-0.55, 0.08, 0.1, 0.35, 0.3, -0.19, 1, 0.22],
	[0.3, 0.04, 0.3, 0.59, 0.9, 0.07, 1, 0.24],
	[0.98, 0.27, -0.3, 0.38, 0.4, -0.22, 1, 0.12],
	[1.5, 1.03, 0, 0.61, 0.6, 0.19, 1, 0.15],
	[2.08, 0.5, 0.2, 0.47, 0.8, 0.17, 1, 0.22],
	[-1.42, 0.05, 2.1, 0.43, 0.6, 0.11, 1, 0.16],
	[0.98, -0.04, 2.3, 0.39, 0.5, -0.11, 1, 0.12],
	[1.55, 0.48, 2, 0.39, 0.7, 0.06, 1, 0.14],
	[-0.2, 0.48, -3.2, 0.39, 0.5, 0.11, 1, 0.12],
	[0.75, 0.72, -3.8, 0.39, 0.6, -0.11, 1, 0.12],
	[-1.9, 0.84, -3.4, 0.39, 0.5, 0.17, 1, 0.14],
	[2.7, 1.06, -3, 0.42, 0.7, -0.17, 1, 0.14],
] as const;

/**
 * Tulips planted along a page, one per listed tool.
 */
export const MEADOW_BED = {
	/** Seed of the repeatable layout. */
	SEED: 1224,
	/** Largest size of one scene unit (in CSS pixels). */
	UNIT: 158,
	/** Scene unit as a multiple of the space between two tulips. */
	UNIT_PER_SPACING: 1.62,
	/** Distance of the camera, which also sets how light falls across the bed. */
	CAMERA_DISTANCE: 5.2,
	/** Shortest and tallest stem. */
	STEM_HEIGHT: [0.72, 1.18],
	/** Smallest and largest flower. */
	FLOWER_SCALE: [0.44, 0.54],
	/** Tightest and widest cup. */
	OPENNESS: [0.35, 0.85],
	/** Grass blades around each tulip. */
	BLADES_PER_TULIP: 240,
	/** Reach of the grass to either side, as a multiple of the space between two tulips. */
	TURF_REACH: 0.9,
	/** Shortest and tallest blade. */
	BLADE_HEIGHT: [0.16, 0.54],
	/** Thinnest and widest blade. */
	BLADE_WIDTH: [0.008, 0.016],
	/** Everyday breeze. */
	WIND_STRENGTH: 0.05,
	/** Time the tulips take to grow and open (in seconds). */
	GROWTH_DURATION: 2.6,
} as const;

/**
 * Wind, growth, scroll and touch behaviour.
 */
export const MEADOW_MOTION = {
	/** Everyday breeze. */
	WIND_STRENGTH: 0.075,
	/** Heading of the wind across the ground, as x then z. */
	WIND_DIRECTION: [0.96, 0.28],
	/** Peak of the gust that carries petals. */
	GUST_STRENGTH: 0.34,
	/** Time the flowers take to grow and open (in seconds). */
	GROWTH_DURATION: 3.2,
	/** Distance a petal flies before it is gone. */
	PETAL_TRAVEL: 8.5,
	/** Scroll progress at which every petal of a departing meadow has flown. */
	SHED_END: 0.78,
	/** Scroll progress at which a departing meadow starts to wash out. */
	WASH_START: 0.58,
	/** Scroll progress at which a returning meadow has cleared its wash. */
	RETURN_WASH_END: 0.45,
	/** How quickly touch follows the pointer (per second). */
	TOUCH_FOLLOW: 7,
	/** How quickly touch fades once the pointer rests (per second). */
	TOUCH_FADE: 0.9,
	/** Longest simulated step, so a paused tab does not jump (in seconds). */
	MAX_STEP: 0.05,
} as const;

/**
 * Direction towards the sun, behind and above the flowers.
 */
export const MEADOW_SUN = {
	/** Unnormalised direction as x, y, z. */
	DIRECTION: [0.35, 0.62, -0.72],
} as const;

/**
 * Lens, light and paper finish applied after the plants are drawn.
 */
export const MEADOW_FINISH = {
	/** Largest blur radius, as a share of the frame height. */
	BLUR_RADIUS: 0.017,
	/** Blur strength behind the focus distance. */
	FAR_BLUR: 1.15,
	/** Blur strength in front of the focus distance. */
	NEAR_BLUR: 1.7,
	/** Glow added around bright petals. */
	GLOW: 0.3,
	/** Colour fringing towards the frame edges. */
	FRINGE: 0.0016,
	/** Strength of the paper texture. */
	GRAIN: 0.028,
} as const;

/**
 * Rendering budget.
 */
export const MEADOW_QUALITY = {
	/** Highest device pixel ratio that is drawn. */
	MAX_PIXEL_RATIO: 1.5,
	/** Lowest device pixel ratio after slowing down. */
	MIN_PIXEL_RATIO: 0.75,
	/** Step by which a slow device lowers its pixel ratio. */
	PIXEL_RATIO_STEP: 0.25,
	/** Average frame time that counts as slow (in seconds). */
	SLOW_FRAME: 0.026,
	/** Frames averaged before quality is judged. */
	SAMPLE_FRAMES: 50,
	/** Multisampling of the plant edges. */
	SAMPLES: 4,
} as const;

/**
 * Shader code shared by every plant.
 */
export const MEADOW_GLSL = {
	/** Repeatable value noise. */
	NOISE: /* glsl */ `
		float hash(vec2 cell) {
			vec3 mixed = fract(vec3(cell.xyx) * 0.1031);
			mixed += dot(mixed, mixed.yzx + 33.33);
			return fract((mixed.x + mixed.y) * mixed.z);
		}
		float noise(vec2 point) {
			vec2 cell = floor(point);
			vec2 local = fract(point);
			local = local * local * (3.0 - 2.0 * local);
			return mix(
				mix(hash(cell), hash(cell + vec2(1.0, 0.0)), local.x),
				mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), local.x),
				local.y
			);
		}
	`,
	/** Wind, touch and the shape of a stalk. */
	FIELD: /* glsl */ `
		uniform float time;
		uniform float windStrength;
		uniform float gust;
		uniform vec2 windDirection;
		uniform float growth;
		uniform float spread;
		uniform float aspect;
		uniform vec3 touch;

		vec2 windAt(vec2 ground) {
			float swell = noise(ground * 0.28 - windDirection * time * 0.5);
			float ripple = noise(ground * 1.1 - windDirection * time * 1.25 + 7.0);
			float push = windStrength * (swell * 1.7 + ripple * 0.7 - 0.45);
			return windDirection * (push + gust * (0.55 + ripple * 0.7));
		}

		vec2 touchAt(vec3 head) {
			vec4 clip = projectionMatrix * viewMatrix * vec4(head, 1.0);
			vec2 away = (clip.xy / clip.w - touch.xy) * vec2(aspect, 1.0);
			float reach = exp(-dot(away, away) * 7.0) * touch.z;
			return vec2(away.x / (abs(away.x) + 0.12), -0.35) * reach * 0.3;
		}

		vec3 stalkPoint(vec3 root, float height, vec2 bend, float seed, float along) {
			float tall = height * growth;
			vec2 lean = bend * along * along;
			vec3 point = root;
			point.xz += lean * tall;
			point.x += sin(along * 5.0 + seed * 40.0) * 0.014 * along * tall;
			point.y += tall * along * (1.0 - 0.4 * dot(lean, lean));
			return point;
		}

		mat3 frameAlong(vec3 up) {
			vec3 side = normalize(cross(vec3(0.0, 0.0, 1.0), up) + vec3(1e-4, 0.0, 0.0));
			return mat3(side, up, cross(side, up));
		}
	`,
	/** Distance haze and light through thin plant tissue. */
	LIGHT: /* glsl */ `
		uniform vec3 sunDirection;
		uniform vec3 hazeColor;

		vec3 hazed(vec3 color, float distanceToEye) {
			return mix(color, hazeColor, smoothstep(5.6, 16.0, distanceToEye) * 0.93);
		}
	`,
} as const;
