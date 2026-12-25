import type { Metadata } from "next";
import { OpenedLender } from "@/components/admin/lenders/opened-lender";

export const metadata: Metadata = { title: "Admin lenders" };

export default function AdminLendersPage() {
	return <OpenedLender />;
}
