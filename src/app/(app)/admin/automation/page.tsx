import type { Metadata } from "next";
import { HealthOverview } from "@/components/admin/automation/health-overview";
import { HealthPlaceholder } from "@/components/admin/automation/health-placeholder";
import { WidePane } from "@/components/shell/wide-pane";

export const metadata: Metadata = { title: "Admin automation" };

export default function AdminAutomationPage() {
	return (
		<WidePane title="Automation" placeholder={<HealthPlaceholder />}>
			<HealthOverview />
		</WidePane>
	);
}
