import Link from "next/link";
import { OPENED_NOT_FOUND } from "@/components/shell/constants";
import { OpenedTitle } from "@/components/shell/opened-title";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { APP_ROUTES } from "@/lib/routes/constants";

/** For an address that names none of the person's listings. `openedId` is the id in that address. */
export function ListingNotFound({ openedId }: { openedId: string }) {
	return (
		<EmptyPane loop="large">
			<OpenedTitle id={openedId}>Listing not found</OpenedTitle>
			<DetailHeader title="Listing not found">
				<p>{OPENED_NOT_FOUND.REASON}</p>
				<ButtonRow className="mt-6">
					<Button asChild>
						<Link href={APP_ROUTES.LISTINGS} scroll={false}>
							See my listings
						</Link>
					</Button>
				</ButtonRow>
			</DetailHeader>
		</EmptyPane>
	);
}
