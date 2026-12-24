"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { SpecimenTheme } from "./types";

export function ToastTriggers({ toasterId }: { toasterId: SpecimenTheme }) {
	function failToCancel() {
		toast.error("Your request was not cancelled. Check your connection.", {
			toasterId,
			action: { label: "Try again", onClick: () => toast.message("Request cancelled.", { toasterId }) },
		});
	}

	return (
		<div className="flex flex-wrap gap-3">
			<Button
				type="button"
				variant="secondary"
				onClick={() => toast.message("Request approved. Ravi M. gets an email.", { toasterId })}
			>
				Confirmation toast
			</Button>
			<Button
				type="button"
				variant="secondary"
				onClick={() => toast.error("Those dates were just taken. Choose other dates.", { toasterId })}
			>
				Error toast
			</Button>
			<Button type="button" variant="secondary" onClick={failToCancel}>
				Toast with action
			</Button>
		</div>
	);
}
