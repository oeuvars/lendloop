import type { Metadata } from "next";
import { Home } from "@/components/loans/home/home";
import { HomePlaceholder } from "@/components/loans/home/home-placeholder";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
	return (
		<WidePane placeholder={<HomePlaceholder />}>
			<Home />
		</WidePane>
	);
}
