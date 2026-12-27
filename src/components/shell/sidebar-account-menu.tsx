"use client";

import { IconCheck, IconChevronRight } from "@tabler/icons-react";
import { DropdownMenu } from "radix-ui";
import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { useThemePortal } from "@/components/ui/theme-scope";
import { themePreference } from "@/lib/theme";
import { THEME_PREFERENCE } from "@/lib/theme/constants";
import { ACCOUNT_ACTIONS, SIDEBAR_ICONS, SIDEBAR_MENU, THEME_ACTIONS } from "./constants";
import { useAccountActions } from "./use-account-actions";
import { useTheme } from "./use-theme";

/** One choice that does something, with its drawing at the right. */
function ActionItem({ label, icon, run }: { label: string; icon: ReactNode; run: () => void }) {
	return (
		<DropdownMenu.Item className={SIDEBAR_MENU.ITEM_CLASSES} onSelect={run}>
			<span className="min-w-0 grow truncate">{label}</span>
			<span className="text-ink-muted">{icon}</span>
		</DropdownMenu.Item>
	);
}

/** The themes beside the menu, the one in use checked. Picking one leaves the menu open. */
function ThemeChoices() {
	const current = useTheme();
	const portal = useThemePortal();

	return (
		<DropdownMenu.Sub>
			<DropdownMenu.SubTrigger className={SIDEBAR_MENU.ITEM_CLASSES}>
				<span className="grow">{ACCOUNT_ACTIONS.THEME.label}</span>
				<IconChevronRight
					size={SIDEBAR_ICONS.SIZE}
					stroke={SIDEBAR_ICONS.STROKE_WIDTH}
					aria-hidden="true"
					className="shrink-0 text-ink-muted"
				/>
			</DropdownMenu.SubTrigger>
			<DropdownMenu.Portal container={portal}>
				<DropdownMenu.SubContent
					sideOffset={8}
					className={classNames(
						"z-50 border bg-surface-raised text-ink motion-safe:data-[state=open]:animate-[ui-fade-in_120ms_ease-out_both]",
						SIDEBAR_MENU.CONTENT_CLASSES,
					)}
				>
					<DropdownMenu.RadioGroup value={current}>
						{THEME_PREFERENCE.CHOICES.map((choice) => (
							<DropdownMenu.RadioItem
								key={choice}
								value={choice}
								className={classNames(SIDEBAR_MENU.ITEM_CLASSES, "group/theme")}
								onSelect={(event) => {
									event.preventDefault();
									themePreference.choose(choice);
								}}
							>
								<span className="flex size-3.5 shrink-0 items-center justify-center rounded-label border border-rule group-data-[state=checked]/theme:border-action group-data-[state=checked]/theme:bg-action group-data-[state=checked]/theme:text-on-action">
									<DropdownMenu.ItemIndicator>
										<IconCheck size={10} stroke={3} aria-hidden="true" />
									</DropdownMenu.ItemIndicator>
								</span>
								{THEME_ACTIONS[choice].name}
							</DropdownMenu.RadioItem>
						))}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.SubContent>
			</DropdownMenu.Portal>
		</DropdownMenu.Sub>
	);
}

/** What the sidebar's account button opens: whose account it is, the themes, and the account actions. */
export function SidebarAccountMenu() {
	const { manage, signOut, email } = useAccountActions();

	return (
		<>
			{email && (
				<>
					<DropdownMenu.Label className="truncate px-2 py-1.5 text-[13px] font-title">
						{email}
					</DropdownMenu.Label>
					<DropdownMenu.Separator className={SIDEBAR_MENU.SEPARATOR_CLASSES} />
				</>
			)}
			<ThemeChoices />
			<ActionItem {...manage} />
			<DropdownMenu.Separator className={SIDEBAR_MENU.SEPARATOR_CLASSES} />
			<ActionItem {...signOut} />
		</>
	);
}
