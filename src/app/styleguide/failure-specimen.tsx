"use client";

import { PaneFailure } from "@/components/shell/pane-boundary";
import { toast } from "@/components/ui/toast";
import type { SpecimenTheme } from "./types";

/** What a pane shows when its page fails. */
export function FailureSpecimen({ toasterId }: { toasterId: SpecimenTheme }) {
	return (
		<PaneFailure
			title="This page could not load"
			error={new Error("A made-up failure")}
			retry={() => toast.message("Trying again.", { toasterId })}
		/>
	);
}
