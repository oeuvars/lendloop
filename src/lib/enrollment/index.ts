import type { Profile } from "../../../shared/types";

/** Holds the current session's `users.ensure` call, so it is sent once however often a screen mounts. */
export class Enrollment {
	private latest: { sessionId: string; profile: Promise<Profile> } | null = null;

	request({ sessionId, send }: { sessionId: string; send: () => Promise<Profile> }) {
		if (this.latest?.sessionId === sessionId) return this.latest.profile;

		const latest = { sessionId, profile: send() };
		this.latest = latest;
		// A failed call is forgotten, so the next request sends a new one.
		latest.profile.catch(() => {
			if (this.latest === latest) this.latest = null;
		});

		return latest.profile;
	}
}

export const enrollment = new Enrollment();
