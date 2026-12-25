import type { Metadata } from "next";
import { OpenedTool } from "@/components/tools/opened-tool";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
	return <OpenedTool />;
}
