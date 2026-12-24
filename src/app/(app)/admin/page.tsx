import type { Metadata } from "next";
import { AdminScreen } from "@/components/admin/admin-screen";
import { PageHeader } from "@/components/shell/page-header";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
	return (
		<>
			<PageHeader title="Admin" />
			<div className="mt-8">
				<AdminScreen />
			</div>
		</>
	);
}
