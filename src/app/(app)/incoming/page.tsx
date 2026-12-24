import type { Metadata } from "next";
import { IncomingLoans } from "@/components/loans/incoming-loans";
import { PageHeader } from "@/components/shell/page-header";

export const metadata: Metadata = { title: "Incoming" };

export default function IncomingPage() {
	return (
		<>
			<PageHeader title="Incoming">Neighbors asking to borrow your tools.</PageHeader>
			<div className="mt-8">
				<IncomingLoans />
			</div>
		</>
	);
}
