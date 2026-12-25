import { DRILL_TURN } from "../constants";
import { FrameStore } from "./frame-store";

/**
 * Draws the turning drill on a canvas laid over its still image. The still is the first
 * frame and is sharper than the others, so it shows whenever that frame is due.
 */
export class DrillTurn {
	private readonly canvas: HTMLCanvasElement;
	private readonly still: HTMLImageElement;
	private frames?: FrameStore;
	private frameSize = 0;
	private targetIndex = 0;
	private drawnIndex?: number;

	constructor({ canvas, still }: { canvas: HTMLCanvasElement; still: HTMLImageElement }) {
		this.canvas = canvas;
		this.still = still;
	}

	/** Starts fetching the frames that suit the drawn size. Later calls do nothing. */
	load() {
		if (this.frames) return;

		const longSide = Math.max(this.canvas.clientWidth, this.canvas.clientHeight) * this.screenDensity();
		this.frameSize =
			longSide <= DRILL_TURN.SMALL_FRAME_SIZE ? DRILL_TURN.SMALL_FRAME_SIZE : DRILL_TURN.LARGE_FRAME_SIZE;
		this.frames = new FrameStore({ frameSize: this.frameSize, onFrame: () => this.draw() });
		this.resize();
		void this.frames.load();
	}

	/** Turns to a point between the first frame (0) and the last (1). */
	show(progress: number) {
		const clamped = Math.min(1, Math.max(0, progress));
		this.targetIndex = Math.round(clamped * (DRILL_TURN.FRAME_COUNT - 1));
		this.draw();
	}

	/** Matches the canvas to its box at the screen's pixel density, up to the frame's own size. */
	resize() {
		if (!this.frames) return;

		const { clientWidth, clientHeight } = this.canvas;
		const density = Math.min(this.screenDensity(), this.frameSize / Math.max(clientWidth, clientHeight));
		const width = Math.round(clientWidth * density);
		const height = Math.round(clientHeight * density);
		// A hidden stage has no size, and drawing into it would hide the still for nothing.
		if (!width || !height || (width === this.canvas.width && height === this.canvas.height)) return;

		this.canvas.width = width;
		this.canvas.height = height;
		this.drawnIndex = undefined;
		this.draw();
	}

	/** Cancels loading, frees the frames, and brings the still back. */
	dispose() {
		this.frames?.dispose();
		this.frames = undefined;
		this.showStill();
	}

	/** Pixels drawn per CSS pixel, held down on a touch device. */
	private screenDensity() {
		const isTouch = window.matchMedia(DRILL_TURN.COARSE_POINTER_QUERY).matches;

		return isTouch ? Math.min(window.devicePixelRatio, DRILL_TURN.TOUCH_PIXEL_DENSITY) : window.devicePixelRatio;
	}

	private draw() {
		const context = this.canvas.getContext("2d");
		if (!context || !this.frames) return;

		const frame = this.frames.closest(this.targetIndex);
		if (!frame) return this.showStill();
		if (frame.index === this.drawnIndex) return;

		const { width, height } = this.canvas;
		context.imageSmoothingQuality = "high";
		context.clearRect(0, 0, width, height);
		const { bitmap, box } = frame;
		context.drawImage(bitmap, box.x * width, box.y * height, box.width * width, box.height * height);
		this.canvas.style.setProperty("--drill-turned", String(frame.index / (DRILL_TURN.FRAME_COUNT - 1)));
		this.drawnIndex = frame.index;
		// The frames are transparent, so the still would show through them.
		this.still.style.opacity = "0";
	}

	private showStill() {
		this.canvas.getContext("2d")?.clearRect(0, 0, this.canvas.width, this.canvas.height);
		this.drawnIndex = undefined;
		this.still.style.opacity = "";
	}
}
