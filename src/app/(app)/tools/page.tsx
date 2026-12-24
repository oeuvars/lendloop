import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shell/page-header";
import { ToolBrowser } from "@/components/tools/tool-browser";
import { SkeletonRows } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
	return (
		<>
			<PageHeader title="Tools">What your neighbors are ready to lend.</PageHeader>
			{/* The category comes from the URL, which is unknown while the page prerenders. */}
			<Suspense fallback={<SkeletonRows label="Loading tools" className="mt-8" />}>
				<ToolBrowser />
			</Suspense>
		</>
	);
}
