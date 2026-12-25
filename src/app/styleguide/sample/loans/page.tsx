import type { Metadata } from "next";
import { OpenedLoan } from "./opened-loan";

export const metadata: Metadata = { title: "Sample loans" };

export default function LoansPage() {
	return <OpenedLoan />;
}
