import type { Metadata } from "next";
import { BorrowedLoans } from "@/components/loans/borrowed-loans";
import { PageHeader } from "@/components/shell/page-header";

export const metadata: Metadata = { title: "My requests" };

export default function RequestsPage() {
	return (
		<>
			<PageHeader title="My requests">Tools you asked to borrow.</PageHeader>
			<div className="mt-8">
				<BorrowedLoans />
			</div>
		</>
	);
}
