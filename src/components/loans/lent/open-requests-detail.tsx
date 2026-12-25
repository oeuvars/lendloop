"use client";

import { Fragment } from "react";
import { useDates } from "@/components/shell/use-dates";
import { DayStrip } from "@/components/ui/day-strip/day-strip";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { DetailNote } from "@/components/ui/detail/detail-note";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { loanBook } from "@/lib/loans";
import type { IncomingLoan } from "../../../../shared/types";
import { MessagesColumn } from "../messages-column";
import { RequestColumn } from "./request-column";

/** Every request that waits for the tool of `loan`, those that share days together. */
export function OpenRequestsDetail({ loan, loans }: { loan: IncomingLoan; loans: IncomingLoan[] }) {
	const dates = useDates();
	const { specifications, groups } = loanBook.openRequests({ loan, loans, dates });

	return (
		<>
			<ToolHeader tool={loan.tool} specifications={specifications} />
			{groups.map(({ title, strip, requests, note }) => (
				<Fragment key={requests[0].loan.loanId}>
					<DetailSection title={title}>
						<DayStrip {...strip} today={dates.today} />
					</DetailSection>
					<DetailColumns>
						{requests.map((request) => (
							<RequestColumn key={request.loan.loanId} request={request} />
						))}
						{/* A request on its own leaves the second column free. */}
						{requests.length === 1 && <MessagesColumn activity={requests[0].loan.activity} />}
					</DetailColumns>
					<DetailNote>{note}</DetailNote>
				</Fragment>
			))}
		</>
	);
}
