import type { ReactNode } from "react";
import { WidePane } from "@/components/shell/wide-pane";

export default function ListingsLayout({ children }: { children: ReactNode }) {
	return <WidePane>{children}</WidePane>;
}
