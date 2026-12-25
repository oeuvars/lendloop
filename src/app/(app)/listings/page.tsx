import type { Metadata } from "next";
import { OpenedListing } from "@/components/listings/opened-listing";

export const metadata: Metadata = { title: "My listings" };

export default function ListingsPage() {
	return <OpenedListing />;
}
