import type { Metadata } from "next";
import { OpenedHomeLoan } from "@/components/loans/home/opened-home-loan";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
	return <OpenedHomeLoan />;
}
