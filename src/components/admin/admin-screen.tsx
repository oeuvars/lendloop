"use client";

import { useProfile } from "@/components/shell/use-profile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminOnly } from "./admin-only";
import { AdminRefusalBoundary } from "./admin-refusal-boundary";
import { AutomationTab } from "./automation-tab";
import { ADMIN_TABS } from "./constants";
import { LendersTab } from "./lenders-tab";
import { ListingsTab } from "./listings-tab";
import { LoansTab } from "./loans-tab";

/** The admin views for an admin, and a plain explanation for anyone else. */
export function AdminScreen() {
	const { role } = useProfile();

	if (role !== "admin") return <AdminOnly />;

	return (
		<AdminRefusalBoundary>
			<Tabs defaultValue={ADMIN_TABS.LOANS.value}>
				<TabsList aria-label="Admin views">
					{Object.values(ADMIN_TABS).map(({ value, label }) => (
						<TabsTrigger key={value} value={value}>
							{label}
						</TabsTrigger>
					))}
				</TabsList>
				{/* Only the open tab is mounted, so only its queries run. */}
				<TabsContent value={ADMIN_TABS.LOANS.value}>
					<LoansTab />
				</TabsContent>
				<TabsContent value={ADMIN_TABS.LISTINGS.value}>
					<ListingsTab />
				</TabsContent>
				<TabsContent value={ADMIN_TABS.LENDERS.value}>
					<LendersTab />
				</TabsContent>
				<TabsContent value={ADMIN_TABS.AUTOMATION.value}>
					<AutomationTab />
				</TabsContent>
			</Tabs>
		</AdminRefusalBoundary>
	);
}
