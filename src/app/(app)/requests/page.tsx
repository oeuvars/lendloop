import type { Metadata } from "next";
import { OpenedRequest } from "@/components/loans/requests/opened-request";

export const metadata: Metadata = { title: "My requests" };

export default function RequestsPage() {
	return <OpenedRequest />;
}
