import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolSkeleton } from "@/components/tools/tool-skeleton";
import { ToolView } from "@/components/tools/tool-view";

export const metadata: Metadata = { title: "Tool details" };

export default function ToolPage() {
	return (
		// The id comes from the URL, which is unknown while the page prerenders.
		<Suspense fallback={<ToolSkeleton />}>
			<ToolView />
		</Suspense>
	);
}
