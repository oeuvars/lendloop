"use client";

import { IconSelector } from "@tabler/icons-react";
import { classNames } from "@/components/ui/class-names";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu/menu";
import { PersonDisc } from "@/components/ui/person-disc";
import { neighborNames } from "@/lib/neighbors";
import { ACCOUNT_ROLES, SIDEBAR_ICONS, SIDEBAR_MENU } from "./constants";
import { SidebarAccountMenu } from "./sidebar-account-menu";
import { useProfile } from "./use-profile";
import { useSidebarOpen } from "./use-sidebar-open";

/** The bordered account switcher button at the foot of the sidebar, matching cybership/v2. */
export function SidebarAccount() {
	const profile = useProfile();
	const [isOpen] = useSidebarOpen();
	const trust = profile.isTrustedLender ? ACCOUNT_ROLES.TRUSTED_LENDER : null;
	const role = profile.role === "admin" ? ACCOUNT_ROLES.ADMIN : trust;
	const fullName = neighborNames.describe(profile);

	return (
		<Menu>
			<MenuTrigger
				title={!isOpen ? fullName : undefined}
				className={classNames(
					"flex cursor-pointer items-center rounded-panel border border-rule bg-surface text-left transition-colors hover:bg-ground focus-visible:outline-offset-[-2px] pointer-coarse:min-h-11",
					isOpen ? "h-10 w-full justify-start gap-2.5 px-2.5" : "size-9 justify-center p-0",
				)}
			>
				<span className="sr-only">Account of </span>
				{!isOpen && <span className="sr-only">{fullName}</span>}
				<PersonDisc person={profile} size="small" className="size-6 border-rule bg-surface-raised text-[11px] font-title text-ink" />
				{isOpen && (
					<>
						<span className="grid min-w-0 flex-1 leading-tight">
							<span className="truncate text-[13px] font-title text-ink">{fullName}</span>
							{role && <span className="truncate text-[11px] text-ink-muted">{role}</span>}
						</span>
						<IconSelector
							size={SIDEBAR_ICONS.SIZE}
							stroke={SIDEBAR_ICONS.STROKE_WIDTH}
							aria-hidden="true"
							className="shrink-0 text-ink-muted"
						/>
					</>
				)}
			</MenuTrigger>
			<MenuContent
				side={isOpen ? "top" : "right"}
				align={isOpen ? "start" : "end"}
				sideOffset={isOpen ? 12 : 14}
				className={classNames(
					SIDEBAR_MENU.CONTENT_CLASSES,
					isOpen ? "min-w-(--radix-dropdown-menu-trigger-width)" : "min-w-56",
				)}
			>
				<SidebarAccountMenu />
			</MenuContent>
		</Menu>
	);
}
