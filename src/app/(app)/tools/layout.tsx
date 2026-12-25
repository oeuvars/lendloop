import type { ReactNode } from "react";
import { SplitPane } from "@/components/shell/split-pane";
import { TOOL_SECTION } from "@/components/tools/constants";
import { ListedToolsProvider } from "@/components/tools/listed-tools";
import { ToolList } from "@/components/tools/tool-list";

export default function ToolsLayout({ children }: { children: ReactNode }) {
	return (
		<ListedToolsProvider>
			<SplitPane {...TOOL_SECTION} list={<ToolList />}>
				{children}
			</SplitPane>
		</ListedToolsProvider>
	);
}
