import type { Metadata } from "next";
import { OpenedLoan } from "../opened-loan";

export const metadata: Metadata = { title: "Sample loans" };

// The pane reads the id from the address, so the page takes no params.
export default function LoanPage() {
	return <OpenedLoan />;
}
