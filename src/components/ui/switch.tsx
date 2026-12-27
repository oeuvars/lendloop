"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { SWITCH } from "./constants";
import { useFieldControl } from "./field";

/**
 * A slide switch with its state written beside it. Name it with a `Field` or `aria-label`,
 * and leave the state out of the name.
 */
export function Switch({ className, ...props }: Omit<ComponentProps<typeof SwitchPrimitive.Root>, "children">) {
	const control = useFieldControl(props);

	return (
		<SwitchPrimitive.Root
			data-slot="switch"
			className={classNames(
				"group/switch inline-flex min-h-11 cursor-pointer items-center gap-3 justify-self-start disabled:cursor-not-allowed disabled:opacity-40",
				className,
			)}
			{...props}
			{...control}
		>
			<span
				data-slot="switch-recess"
				aria-hidden="true"
				className="relative h-6 w-12 shrink-0 border border-ink/55 bg-surface group-data-[state=checked]/switch:bg-volt"
			>
				<SwitchPrimitive.Thumb
					data-slot="switch-thumb"
					className="absolute top-0.5 left-0.5 flex h-4.5 w-6 items-center justify-center gap-0.5 bg-ink motion-safe:transition-[translate] motion-safe:duration-150 motion-safe:ease-out data-[state=checked]:translate-x-4.5 not-forced-colors:data-[state=checked]:bg-on-volt forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none"
				>
					{Array.from(Array(SWITCH.RIB_COUNT).keys(), (rib) => (
						<span
							key={rib}
							className="h-2.5 w-px bg-ground not-forced-colors:group-data-[state=checked]/switch:bg-volt forced-colors:bg-[Canvas]"
						/>
					))}
				</SwitchPrimitive.Thumb>
			</span>
			<span aria-hidden="true" className="inline-block w-7 text-left text-data group-data-[state=checked]/switch:hidden">
				{SWITCH.OFF}
			</span>
			<span aria-hidden="true" className="hidden w-7 text-left text-data group-data-[state=checked]/switch:inline-block">
				{SWITCH.ON}
			</span>
		</SwitchPrimitive.Root>
	);
}
