import type { Metadata } from "next";
import { AutomationTab } from "@/components/admin/automation-tab";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin automation" };

export default function AdminAutomationPage() {
	return (
		<WidePane title="Automation">
			<AutomationTab />
		</WidePane>
	);
}
