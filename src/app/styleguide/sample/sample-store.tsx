"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { SAMPLE_LOANS } from "./constants";
import type { SampleLoan } from "./types";

const SampleStoreContext = createContext<{
	loans: readonly SampleLoan[];
	/** Also declines every other request for the tool that wants one of the same days. */
	approve: (request: { loanId: string }) => void;
} | null>(null);

export function useSampleStore() {
	const store = useContext(SampleStoreContext);
	if (!store) throw new Error("useSampleStore needs a SampleStore above it.");

	return store;
}

/** Holds the sample loans and carries out an approval on them, as the backend does. A reload starts over. */
export function SampleStore({ children }: { children: ReactNode }) {
	const [loans, setLoans] = useState<readonly SampleLoan[]>(SAMPLE_LOANS.ALL);

	function approve({ loanId }: { loanId: string }) {
		const approved = loans.find((loan) => loan.loanId === loanId);
		if (!approved) return;

		setLoans(
			loans.map((loan): SampleLoan => {
				if (loan === approved) return { ...loan, status: "approved", decidedDaysAgo: 0 };

				const isRival =
					loan.status === "requested" &&
					loan.tool.toolId === approved.tool.toolId &&
					loan.startsIn <= approved.endsIn &&
					approved.startsIn <= loan.endsIn;

				return isRival ? { ...loan, status: "declined", decidedDaysAgo: 0 } : loan;
			}),
		);
	}

	return <SampleStoreContext value={{ loans, approve }}>{children}</SampleStoreContext>;
}
