import type { ReactNode } from "react";
import { WidePane } from "@/components/shell/wide-pane";

export default function ToolsLayout({ children }: { children: ReactNode }) {
	return <WidePane>{children}</WidePane>;
}
