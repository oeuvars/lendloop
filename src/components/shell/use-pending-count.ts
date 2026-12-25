"use client";

import { useQuery_experimental } from "convex/react";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { api } from "../../../convex/_generated/api";

/**
 * `count` is how many requests wait for the person's answer, and 0 while that is unknown.
 *
 * A count that fails stops reading its query. It reads it again when the address changes, and when
 * `forgetFailure` is called, which a "Try again" does. The client shares one subscription among all readers
 * of a query, and while one of them holds it, a new reader gets the answer that is there and nothing is
 * sent. So a count that held on to a failure would keep "Try again" in a pane from reaching the server.
 * At the press the count and the pane have both let go, so neither is handed the old failure.
 */
export function usePendingCount() {
	const pathname = usePathname() ?? "";
	const [failedPathname, setFailedPathname] = useState<string | null>(null);
	const forgetFailure = useCallback(() => setFailedPathname(null), []);
	// Leaving the address forgets the failure, so that coming back to it asks again.
	if (failedPathname !== null && failedPathname !== pathname) setFailedPathname(null);

	const incoming = useQuery_experimental({
		query: api.loans.incoming,
		args: failedPathname === pathname ? "skip" : {},
	});
	if (incoming.status === "error") setFailedPathname(pathname);

	const count =
		incoming.status === "success" ? incoming.data.filter((loan) => loan.status === "requested").length : 0;

	return { count, forgetFailure };
}
