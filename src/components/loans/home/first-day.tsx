import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { FirstDayOffers } from "./first-day-offers";

/** Home with no open loan. */
export function FirstDay({ hasClosedLoans }: { hasClosedLoans: boolean }) {
	return (
		<EmptyPane>
			<DetailHeader
				size="medium"
				className="pane-wide:pb-16"
				title={
					hasClosedLoans ? (
						<>
							No open loans <br />
							right now.
						</>
					) : (
						<>
							Neither a borrower <br />
							nor a lender, yet.
						</>
					)
				}
			/>
			<FirstDayOffers />
		</EmptyPane>
	);
}
