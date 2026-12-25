import type { Metadata } from "next";
import { OpenedHomeLoan } from "@/components/loans/home/opened-home-loan";

export const metadata: Metadata = { title: "Home" };

// The pane reads the id from the address, so the page takes no params.
export default function HomeLoanPage() {
	return <OpenedHomeLoan />;
}
