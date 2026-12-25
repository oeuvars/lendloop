import type { Metadata } from "next";
import { ListingsTab } from "@/components/admin/listings-tab";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin listings" };

export default function AdminListingsPage() {
	return (
		<WidePane title="Listings">
			<ListingsTab />
		</WidePane>
	);
}
