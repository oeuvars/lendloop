"use client";

import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu/menu";
import { AccountIdentity } from "./account-identity";
import { useAccountActions } from "./use-account-actions";
import { useProfile } from "./use-profile";

/** The account at the foot of the sidebar, which opens its menu above itself. */
export function SidebarAccount() {
	const profile = useProfile();
	const actions = useAccountActions();

	return (
		<Menu>
			<MenuTrigger className="flex max-w-full cursor-pointer items-center text-left pointer-coarse:min-h-11">
				<span className="sr-only">Account of </span>
				<AccountIdentity person={profile} size="small" />
			</MenuTrigger>
			{/* Starts 12px left of the trigger, so the items' drawings line up near its disc. */}
			<MenuContent side="top" align="start" alignOffset={-12} sideOffset={12} className="w-58">
				{actions.map(({ id, label, icon, run }) => (
					<MenuItem key={id} icon={icon} label={label} onSelect={run} />
				))}
			</MenuContent>
		</Menu>
	);
}
