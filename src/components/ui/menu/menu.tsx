"use client";

import { DropdownMenu } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../class-names";
import { useThemePortal } from "../theme-scope";
import { MENU } from "./constants";
import "../motion.css";

export function Menu(props: ComponentProps<typeof DropdownMenu.Root>) {
	return <DropdownMenu.Root {...props} />;
}

export function MenuTrigger(props: ComponentProps<typeof DropdownMenu.Trigger>) {
	return <DropdownMenu.Trigger data-slot="menu-trigger" {...props} />;
}

/** The floating list of choices. It opens inside the nearest theme scope and scrolls when tall. */
export function MenuContent({
	className,
	sideOffset = 4,
	...props
}: ComponentProps<typeof DropdownMenu.Content>) {
	const portal = useThemePortal();

	return (
		<DropdownMenu.Portal container={portal}>
			<DropdownMenu.Content
				data-slot="menu-content"
				sideOffset={sideOffset}
				className={classNames(
					"z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-48 overflow-y-auto rounded-panel border border-ink bg-surface-raised py-1 text-ink motion-safe:data-[state=open]:animate-[ui-enter_140ms_ease-out]",
					className,
				)}
				{...props}
			/>
		</DropdownMenu.Portal>
	);
}

/** One choice, with an optional 16px drawing before its words. */
export function MenuItem({
	icon,
	label,
	className,
	...props
}: Omit<ComponentProps<typeof DropdownMenu.Item>, "children" | "asChild"> & {
	icon?: ReactNode;
	label: string;
}) {
	return (
		<DropdownMenu.Item data-slot="menu-item" className={classNames(MENU.ITEM_CLASSES, className)} {...props}>
			{icon}
			<span className="min-w-0 grow truncate">{label}</span>
		</DropdownMenu.Item>
	);
}
