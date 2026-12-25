import type { Metadata } from "next";
import { AUTOMATION_SCREEN } from "@/components/admin/automation/constants";
import { HealthOverview } from "@/components/admin/automation/health-overview";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin automation" };

export default function AdminAutomationPage() {
	return (
		<WidePane title="Automation" loadingLabel={AUTOMATION_SCREEN.LOADING}>
			<HealthOverview />
		</WidePane>
	);
}
