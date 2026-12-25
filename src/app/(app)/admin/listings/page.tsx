import type { Metadata } from "next";
import { OpenedListing } from "@/components/admin/listings/opened-listing";

export const metadata: Metadata = { title: "Admin listings" };

export default function AdminListingsPage() {
	return <OpenedListing />;
}
