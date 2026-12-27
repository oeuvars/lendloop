import type { HomeDay } from "@/lib/loans/home/types";
import { HOME_SHAPE } from "./constants";
import type { HomeShape } from "./types";

/**
 * Keeps in this browser the shape Home last had, so that its placeholder takes the same room. It holds
 * counts only.
 */
export class HomeShapeMemory {
	private readonly listeners = new Set<() => void>();
	/** The stored text that `shape` was read from. A snapshot has to stay the same object until it changes. */
	private text: string | null = null;
	private shape: HomeShape = HOME_SHAPE.DEFAULT;

	/** The shape that the next visit starts from: what is answered or closed now is gone by then. */
	describe(day: HomeDay | null): HomeShape {
		if (!day) return { layout: "offer" };

		const cardCount = day.cards.filter((card) => card.waitingCount > 0).length;
		const rowButtons = day.nextLoans
			.filter(({ own }) => own.loan.status === "requested" || own.loan.status === "approved")
			.map(({ end }) => end?.kind === "return" || end?.kind === "email");
		const otherCount = day.otherRequestCount + day.otherLoanCounts.lender + day.otherLoanCounts.borrower;
		if (cardCount + rowButtons.length + otherCount === 0) return { layout: "offer" };

		return {
			layout: "day",
			cardCount,
			rowButtons,
			hasLateLine: day.lateTools !== null,
			hasMoreRequests: day.otherRequestCount > 0,
		};
	}

	remember(day: HomeDay | null) {
		const text = JSON.stringify(this.describe(day));
		if (text === this.read()) return;

		try {
			window.localStorage.setItem(HOME_SHAPE.STORAGE_KEY, text);
		} catch {
			return;
		}

		for (const listener of this.listeners) listener();
	}

	subscribe = (listener: () => void) => {
		this.listeners.add(listener);

		return () => {
			this.listeners.delete(listener);
		};
	};

	current = (): HomeShape => {
		const text = this.read();
		if (text !== this.text) {
			this.text = text;
			this.shape = this.parse(text);
		}

		return this.shape;
	};

	private read() {
		try {
			return window.localStorage.getItem(HOME_SHAPE.STORAGE_KEY);
		} catch {
			return null;
		}
	}

	private parse(text: string | null): HomeShape {
		try {
			const stored = JSON.parse(text ?? "null") as Partial<Extract<HomeShape, { layout: "day" }>> | HomeShape;
			if (stored?.layout === "offer") return { layout: "offer" };
			if (stored?.layout === "day" && typeof stored.cardCount === "number" && Array.isArray(stored.rowButtons)) {
				return stored as HomeShape;
			}
		} catch {
			// Text that is not ours counts as nothing stored.
		}

		return HOME_SHAPE.DEFAULT;
	}
}

export const homeShapeMemory = new HomeShapeMemory();
