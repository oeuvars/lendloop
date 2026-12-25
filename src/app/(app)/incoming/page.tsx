import type { Metadata } from "next";
import { OpenedIncomingLoan } from "@/components/loans/incoming/opened-incoming-loan";

export const metadata: Metadata = { title: "Incoming" };

export default function IncomingPage() {
	return <OpenedIncomingLoan />;
}
