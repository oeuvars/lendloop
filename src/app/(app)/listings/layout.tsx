import Link from "next/link";
import type { ReactNode } from "react";
import { LISTING_SECTION } from "@/components/listings/constants";
import { ListingDraftsProvider } from "@/components/listings/listing-drafts-provider";
import { ListingList } from "@/components/listings/listing-list";
import { SplitPane } from "@/components/shell/split-pane";
import { Button } from "@/components/ui/button";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { APP_ROUTES } from "@/lib/routes/constants";

export default function ListingsLayout({ children }: { children: ReactNode }) {
	return (
		<ListingDraftsProvider>
			<SplitPane
				{...LISTING_SECTION}
				action={
					<Button asChild variant="secondary" size="small">
						<Link href={APP_ROUTES.LISTING_NEW} scroll={false}>
							List a tool
						</Link>
					</Button>
				}
				list={<ListingList />}
				openedPlaceholder={<DetailSkeleton shape="form" />}
			>
				{children}
			</SplitPane>
		</ListingDraftsProvider>
	);
}
