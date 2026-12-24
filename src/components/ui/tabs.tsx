"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";

export function Tabs(props: ComponentProps<typeof TabsPrimitive.Root>) {
	return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}

/** The row of tabs on its rule. It scrolls sideways when the tabs do not fit. */
export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
	return (
		<div data-slot="tabs-rail" className="border-b">
			<TabsPrimitive.List
				data-slot="tabs-list"
				// The padding is room for the focus ring, which a scrolling box would clip.
				className={classNames(
					"-mx-1.5 flex scroll-px-1.5 gap-6 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
					className,
				)}
				{...props}
			/>
		</div>
	);
}

/** One tab. The selected one carries an ink bar that sits on the rule. */
export function TabsTrigger({
	count,
	className,
	children,
	...props
}: ComponentProps<typeof TabsPrimitive.Trigger> & { count?: number }) {
	return (
		<TabsPrimitive.Trigger
			data-slot="tabs-trigger"
			className={classNames(
				"relative flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-data text-ink-muted disabled:pointer-events-none disabled:opacity-40 data-[state=active]:text-ink data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:-bottom-1.5 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-ink",
				className,
			)}
			{...props}
		>
			{children}{" "}
			{count !== undefined && (
				<span data-slot="tabs-count" className="tabular-nums">
					{count}
				</span>
			)}
		</TabsPrimitive.Trigger>
	);
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
	return <TabsPrimitive.Content data-slot="tabs-content" className={classNames("pt-6", className)} {...props} />;
}
