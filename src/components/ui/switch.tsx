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
				"group/switch inline-flex min-h-11 cursor-pointer items-center gap-3 justify-self-start [-webkit-tap-highlight-color:transparent] disabled:cursor-not-allowed disabled:opacity-40",
				className,
			)}
			{...props}
			{...control}
		>
			<span
				data-slot="switch-recess"
				aria-hidden="true"
				className="relative h-6 w-12 shrink-0 border border-ink/55 bg-surface transition-[scale,background-color,border-color] duration-150 ease-(--ease-ui) group-data-[state=checked]/switch:bg-volt motion-safe:group-not-disabled/switch:group-active/switch:scale-[0.96] motion-reduce:transition-[background-color,border-color]"
			>
				<SwitchPrimitive.Thumb
					data-slot="switch-thumb"
					className="absolute top-0.5 left-0.5 flex h-4.5 w-6 items-center justify-center gap-0.5 bg-ink transition-[translate,background-color] duration-150 ease-(--ease-ui) data-[state=checked]:translate-x-4.5 not-forced-colors:data-[state=checked]:bg-on-volt motion-reduce:transition-[background-color] forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none"
				>
					{Array.from(Array(SWITCH.RIB_COUNT).keys(), (rib) => (
						<span
							key={rib}
							className="h-2.5 w-px bg-ground transition-[background-color] duration-150 ease-(--ease-ui) not-forced-colors:group-data-[state=checked]/switch:bg-volt forced-colors:bg-[Canvas]"
						/>
					))}
				</SwitchPrimitive.Thumb>
			</span>
			<span aria-hidden="true" className="grid w-7 text-left text-data">
				<span className="[grid-area:1/1] transition-opacity duration-150 ease-out group-data-[state=checked]/switch:opacity-0">
					{SWITCH.OFF}
				</span>
				<span className="[grid-area:1/1] opacity-0 transition-opacity duration-150 ease-out group-data-[state=checked]/switch:opacity-100">
					{SWITCH.ON}
				</span>
			</span>
		</SwitchPrimitive.Root>
	);
}
