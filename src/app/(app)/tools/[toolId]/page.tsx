import type { Metadata } from "next";
import { OpenedTool } from "@/components/tools/opened-tool";

export const metadata: Metadata = { title: "Tool details" };

// The pane reads the id from the address, so the page takes no params.
export default function ToolPage() {
	return <OpenedTool />;
}
