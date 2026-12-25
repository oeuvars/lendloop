import type { Metadata } from "next";
import { AllLoans } from "@/components/admin/loans/all-loans";
import { LOAN_SCREEN } from "@/components/admin/loans/constants";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin loans" };

export default function AdminLoansPage() {
	return (
		<WidePane title="Loans" note="Newest first" loadingLabel={LOAN_SCREEN.LOADING}>
			<AllLoans />
		</WidePane>
	);
}
