import type { ReactNode } from "react";
import { LISTING_SECTION } from "@/components/admin/listings/constants";
import { ListingList } from "@/components/admin/listings/listing-list";
import { SplitPane } from "@/components/shell/split-pane";

export default function AdminListingsLayout({ children }: { children: ReactNode }) {
	return (
		<SplitPane {...LISTING_SECTION} list={<ListingList />}>
			{children}
		</SplitPane>
	);
}
