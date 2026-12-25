import type { Metadata } from "next";
import { OpenedRequest } from "@/components/loans/requests/opened-request";

export const metadata: Metadata = { title: "My requests" };

// The pane reads the id from the address, so the page takes no params.
export default function RequestPage() {
	return <OpenedRequest />;
}
