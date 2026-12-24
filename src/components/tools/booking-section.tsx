"use client";

import { useQuery } from "convex/react";
import { useId, useRef } from "react";
import { SkeletonRows } from "@/components/ui/skeleton";
import { booking } from "@/lib/booking";
import { api } from "../../../convex/_generated/api";
import type { ToolDetail } from "../../../shared/types";
import { RequestBlockerNotice } from "./request-blocker-notice";
import { RequestForm } from "./request-form";

/** The request form, or the reason there is none. */
export function BookingSection({ tool }: { tool: ToolDetail }) {
	const loans = useQuery(api.loans.mine);
	const headingId = useId();
	const headingRef = useRef<HTMLHeadingElement>(null);
	const blocker = loans && booking.blockerFor({ tool, loans });

	return (
		<section aria-labelledby={headingId} className="mt-10 xl:mt-0">
			<h2 id={headingId} ref={headingRef} tabIndex={-1} className="text-heading">
				Borrow this tool
			</h2>
			<div className="mt-4">
				{blocker === undefined ? (
					<SkeletonRows label="Loading your requests" count={1} className="max-w-md" />
				) : blocker ? (
					<RequestBlockerNotice blocker={blocker} lender={tool.lender} />
				) : (
					// A sent request replaces the form, so focus moves to the heading above what comes next.
					<RequestForm tool={tool} onSent={() => headingRef.current?.focus()} />
				)}
			</div>
		</section>
	);
}
