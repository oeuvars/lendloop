import { CLOCK, COMMUNITY_DATE, COMMUNITY_TIME } from "./constants";

/** The time every screen reads. It moves once a minute and runs a timer only while someone listens. */
export class Clock {
	private readonly listeners = new Set<() => void>();
	private readonly calendar = new Intl.DateTimeFormat(COMMUNITY_DATE.LOCALE, COMMUNITY_DATE.FORMAT);
	private readonly time = new Intl.DateTimeFormat(COMMUNITY_TIME.LOCALE, COMMUNITY_TIME.FORMAT);
	private timer: ReturnType<typeof setTimeout> | null = null;

	subscribe = (listener: () => void) => {
		this.listeners.add(listener);
		if (this.timer === null) this.schedule();

		return () => {
			this.listeners.delete(listener);
			if (this.listeners.size > 0 || this.timer === null) return;

			clearTimeout(this.timer);
			this.timer = null;
		};
	};

	/** The start of the current minute, in epoch milliseconds. */
	snapshot = () => {
		const now = Date.now();

		return now - (now % CLOCK.TICK_MS);
	};

	/** The community's `YYYY-MM-DD` at a moment. */
	today({ at }: { at: number }) {
		const parts = this.calendar.formatToParts(at);
		const read = (wanted: Intl.DateTimeFormatPartTypes) => parts.find(({ type }) => type === wanted)?.value;

		return `${read("year")}-${read("month")}-${read("day")}`;
	}

	/** The community's time of day at a moment, for example "18:40". */
	timeOfDay({ at }: { at: number }) {
		return this.time.format(at);
	}

	private schedule() {
		this.timer = setTimeout(
			() => {
				this.schedule();
				for (const listener of this.listeners) listener();
			},
			CLOCK.TICK_MS - (Date.now() % CLOCK.TICK_MS),
		);
	}
}

export const clock = new Clock();
