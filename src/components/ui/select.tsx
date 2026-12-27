"use client";

import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { SELECT } from "./constants";
import { controlVariants, useFieldControl } from "./field";
import { CheckGlyph, ChevronDownGlyph } from "./glyphs";
import { MENU } from "./menu/constants";
import { useThemePortal } from "./theme-scope";
import "./motion.css";

export function Select(props: ComponentProps<typeof SelectPrimitive.Root>) {
	return <SelectPrimitive.Root {...props} />;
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
				"group/select flex cursor-pointer items-center justify-between gap-1 text-left max-[22.5rem]:gap-0.5 max-[22.5rem]:pr-2 data-placeholder:text-ink-muted *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate",
				className,
			)}
			{...props}
			{...control}
		>
			{children}
			<SelectPrimitive.Icon asChild>
				<ChevronDownGlyph className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-(--ease-ui) group-data-[state=open]/select:rotate-180" />
			</SelectPrimitive.Icon>
		</SelectPrimitive.Trigger>
	);
}

/** The list of choices. It opens under the trigger inside the nearest theme scope and scrolls when tall. */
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
					"relative z-50 max-h-[min(20rem,var(--radix-select-content-available-height))] origin-(--radix-select-content-transform-origin) overflow-hidden rounded-panel border border-ink bg-surface-raised py-1 text-ink data-[state=closed]:pointer-events-none data-[side=bottom]:[--motion-shift-y:-0.25rem] data-[side=left]:[--motion-shift-x:0.25rem] data-[side=left]:[--motion-shift-y:0px] data-[side=right]:[--motion-shift-x:-0.25rem] data-[side=right]:[--motion-shift-y:0px] data-[side=top]:[--motion-shift-y:0.25rem] motion-safe:data-[state=open]:animate-[ui-popover-enter_180ms_var(--ease-ui)_both] motion-safe:data-[state=closed]:animate-[ui-popover-exit_120ms_ease-out_forwards] motion-reduce:data-[state=open]:animate-[ui-fade-in_140ms_ease-out_both] motion-reduce:data-[state=closed]:animate-[ui-fade-out_100ms_ease-out_forwards]",
					position === "popper" && "w-(--radix-select-trigger-width)",
					className,
				)}
				{...props}
			>
				<SelectPrimitive.ScrollUpButton className={scrollButtonClasses}>
					<ChevronDownGlyph className="rotate-180" />
				</SelectPrimitive.ScrollUpButton>
				<SelectPrimitive.Viewport className="overscroll-contain">{children}</SelectPrimitive.Viewport>
				<SelectPrimitive.ScrollDownButton className={scrollButtonClasses}>
					<ChevronDownGlyph />
				</SelectPrimitive.ScrollDownButton>
			</SelectPrimitive.Content>
		</SelectPrimitive.Portal>
	);
}

/** One choice. The chosen one carries the check glyph. */
export function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
	return (
		<SelectPrimitive.Item
			data-slot="select-item"
			className={classNames(
				MENU.ITEM_CLASSES,
				"justify-between py-1.5 wrap-anywhere",
				// Radix highlights the choice the pointer or the keyboard moved to last. A pointer at rest on
				// another one must not light it too. Forced colors drop the fill, so an outline stands in.
				"hover:bg-transparent hover:text-inherit forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2",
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
