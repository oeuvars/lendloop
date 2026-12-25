import type { Metadata } from "next";
import { NewListing } from "@/components/listings/new-listing";

export const metadata: Metadata = { title: "List a tool" };

export default function NewListingPage() {
	return <NewListing />;
}
