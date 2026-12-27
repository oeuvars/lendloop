import type { Metadata } from "next";
import { AllLoans } from "@/components/admin/loans/all-loans";
import { LoansPlaceholder } from "@/components/admin/loans/loans-placeholder";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin loans" };

export default function AdminLoansPage() {
	return (
		<WidePane title="Loans" note="Newest first" placeholder={<LoansPlaceholder />}>
			<AllLoans />
		</WidePane>
	);
}
