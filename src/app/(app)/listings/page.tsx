import type { Metadata } from "next";
import { ListingsView } from "@/components/listings/listings-view";

export const metadata: Metadata = { title: "My listings" };

export default function ListingsPage() {
	return <ListingsView />;
}
