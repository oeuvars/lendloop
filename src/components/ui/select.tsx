"use client";

import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { SELECT } from "./constants";
import { controlVariants, useFieldControl } from "./field";
import { CheckGlyph, ChevronDownGlyph } from "./glyphs";
import { useThemePortal } from "./theme-scope";
import "./motion.css";

export function Select(props: ComponentProps<typeof SelectPrimitive.Root>) {
	return <SelectPrimitive.Root {...props} />;
}

export function SelectGroup(props: ComponentProps<typeof SelectPrimitive.Group>) {
	return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

export function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) {
	return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

/** The closed control, with the metrics of a text field. */
export function SelectTrigger({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Trigger>) {
	const control = useFieldControl(props);

	return (
		<SelectPrimitive.Trigger
			data-slot="select-trigger"
			className={classNames(
				controlVariants(),
				"flex cursor-pointer items-center justify-between gap-3 text-left data-placeholder:text-ink-muted *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate",
				className,
			)}
			{...props}
			{...control}
		>
			{children}
			<SelectPrimitive.Icon asChild>
				<ChevronDownGlyph />
			</SelectPrimitive.Icon>
		</SelectPrimitive.Trigger>
	);
}

/** The menu. It opens under the trigger inside the nearest theme scope and scrolls when tall. */
export function SelectContent({
	className,
	children,
	position = "popper",
	sideOffset = SELECT.SIDE_OFFSET,
	...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
	const portal = useThemePortal();
	const scrollButtonClasses = "flex h-8 shrink-0 cursor-default items-center justify-center";

	return (
		<SelectPrimitive.Portal container={portal}>
			<SelectPrimitive.Content
				data-slot="select-content"
				position={position}
				sideOffset={sideOffset}
				className={classNames(
					"relative z-50 max-h-[min(20rem,var(--radix-select-content-available-height))] overflow-hidden rounded-panel border border-ink bg-surface text-ink motion-safe:data-[state=open]:animate-[ui-enter_140ms_ease-out]",
					position === "popper" && "w-(--radix-select-trigger-width)",
					className,
				)}
				{...props}
			>
				<SelectPrimitive.ScrollUpButton className={scrollButtonClasses}>
					<ChevronDownGlyph className="rotate-180" />
				</SelectPrimitive.ScrollUpButton>
				<SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
				<SelectPrimitive.ScrollDownButton className={scrollButtonClasses}>
					<ChevronDownGlyph />
				</SelectPrimitive.ScrollDownButton>
			</SelectPrimitive.Content>
		</SelectPrimitive.Portal>
	);
}

export function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
	return (
		<SelectPrimitive.Label
			data-slot="select-label"
			className={classNames("px-3 pt-3 pb-1 text-data-small text-ink-muted", className)}
			{...props}
		/>
	);
}

/** One choice. The chosen one carries the check glyph. */
export function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
	return (
		<SelectPrimitive.Item
			data-slot="select-item"
			className={classNames(
				// The ring is inset because the scrolling menu would clip an outer one.
				"flex min-h-11 cursor-pointer select-none items-center justify-between gap-3 px-3 py-2 text-body focus-visible:-outline-offset-2 data-highlighted:bg-surface-raised data-disabled:pointer-events-none data-disabled:opacity-40",
				className,
			)}
			{...props}
		>
			<SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
			<SelectPrimitive.ItemIndicator asChild>
				<CheckGlyph />
			</SelectPrimitive.ItemIndicator>
		</SelectPrimitive.Item>
	);
}
