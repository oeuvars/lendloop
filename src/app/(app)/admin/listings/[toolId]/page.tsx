import type { Metadata } from "next";
import { OpenedListing } from "@/components/admin/listings/opened-listing";

export const metadata: Metadata = { title: "Admin listing" };

// The pane reads the id from the address, so the page takes no params.
export default function AdminListingPage() {
	return <OpenedListing />;
}
