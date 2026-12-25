import type { Metadata } from "next";
import { LoansTab } from "@/components/admin/loans-tab";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin loans" };

export default function AdminLoansPage() {
	return (
		<WidePane title="Loans">
			<LoansTab />
		</WidePane>
	);
}
