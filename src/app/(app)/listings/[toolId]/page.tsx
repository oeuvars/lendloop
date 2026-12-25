import type { Metadata } from "next";
import { OpenedListing } from "@/components/listings/opened-listing";

export const metadata: Metadata = { title: "My listings" };

// The pane reads the id from the address, so the page takes no params.
export default function ListingPage() {
	return <OpenedListing />;
}
