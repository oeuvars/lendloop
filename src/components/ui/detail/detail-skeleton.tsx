"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DaysPlaceholder } from "./days-placeholder";
import { FormPlaceholder } from "./form-placeholder";
import { SettingPlaceholder } from "./setting-placeholder";

const DetailSkeletonLabelContext = createContext<string | undefined>(undefined);

/** Sets what every `DetailSkeleton` inside says to a screen reader, for example "Loading the tool". */
export function DetailSkeletonLabel({ label, children }: { label: string; children: ReactNode }) {
	return <DetailSkeletonLabelContext value={label}>{children}</DetailSkeletonLabelContext>;
}

/**
 * Stands where an opened thing will be, in the shape of what is on its way: `days` for one with a strip
 * of days, `form` for one with a form, and `setting` for a person with a setting and their tools. The
 * blocks hold the heights of what replaces them, so that it arrives without a jump. A screen reader hears
 * the words of the `DetailSkeletonLabel` around it, and nothing where there is none.
 */
export function DetailSkeleton({ shape = "days" }: { shape?: "days" | "form" | "setting" }) {
	const label = useContext(DetailSkeletonLabelContext);

	return (
		<div data-slot="detail-skeleton" role="status">
			{label && (
				<span data-slot="detail-skeleton-label" className="sr-only">
					{label}
				</span>
			)}
			<div aria-hidden="true">
				{shape === "days" && <DaysPlaceholder />}
				{shape === "form" && <FormPlaceholder />}
				{shape === "setting" && <SettingPlaceholder />}
			</div>
		</div>
	);
}
