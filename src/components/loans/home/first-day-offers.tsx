import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { BORROWING_OFFER } from "@/lib/loans/constants";
import { APP_ROUTES } from "@/lib/routes/constants";
import { LISTING_OFFER } from "@/lib/tools/constants";
import { FreeTools } from "./free-tools";

/** The two ways to get a first loan: borrow a tool, or list one. */
export function FirstDayOffers() {
	return (
		<DetailColumns>
			<DetailColumn title="Borrow a tool">
				<p className="mt-2">{BORROWING_OFFER.INVITATION}</p>
				<FreeTools />
				<ButtonRow className="mt-6">
					<Button asChild>
						<Link href={APP_ROUTES.TOOLS}>Browse tools</Link>
					</Button>
				</ButtonRow>
			</DetailColumn>
			<DetailColumn title="Lend one of yours">
				<p className="mt-2">{LISTING_OFFER.INVITATION}</p>
				<ButtonRow className="mt-6">
					<Button asChild variant="secondary">
						<Link href={APP_ROUTES.LISTING_NEW}>List a tool</Link>
					</Button>
				</ButtonRow>
			</DetailColumn>
		</DetailColumns>
	);
}
