import type { Metadata } from "next";
import { OpenedLender } from "@/components/admin/lenders/opened-lender";

export const metadata: Metadata = { title: "Admin lender" };

// The pane reads the id from the address, so the page takes no params.
export default function AdminLenderPage() {
	return <OpenedLender />;
}
