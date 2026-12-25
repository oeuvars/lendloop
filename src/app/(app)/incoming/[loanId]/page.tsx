import type { Metadata } from "next";
import { OpenedIncomingLoan } from "@/components/loans/incoming/opened-incoming-loan";

export const metadata: Metadata = { title: "Incoming" };

// The pane reads the id from the address, so the page takes no params.
export default function IncomingLoanPage() {
	return <OpenedIncomingLoan />;
}
