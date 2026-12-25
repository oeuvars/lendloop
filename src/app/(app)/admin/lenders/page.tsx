import type { Metadata } from "next";
import { LendersTab } from "@/components/admin/lenders-tab";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin lenders" };

export default function AdminLendersPage() {
	return (
		<WidePane title="Lenders">
			<LendersTab />
		</WidePane>
	);
}
