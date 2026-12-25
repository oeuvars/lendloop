import type { Metadata } from "next";
import { WidePane } from "@/components/shell/wide-pane";
import { SAMPLE_LINKS } from "../constants";
import { SampleTable } from "./sample-table";

export const metadata: Metadata = { title: "Sample table" };

export default function TablePage() {
	return (
		<WidePane title={SAMPLE_LINKS.TABLE.label} note="Waiting requests first">
			<SampleTable />
		</WidePane>
	);
}
