"use client";

import { ToolStatus } from "@/components/tools/tool-status";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RecordRow } from "@/components/ui/record-list";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { errorMessages } from "@/lib/errors";
import { neighborNames } from "@/lib/neighbors";
import type { ToolSummary } from "../../../shared/types";

/** One listed tool, with the admin's way to take it down. */
export function ListingAdminRow({ tool, onRemove }: { tool: ToolSummary; onRemove: () => Promise<void> }) {
	return (
		<RecordRow
			tabIndex={-1}
			title={tool.name}
			details={
				<>
					<span>{CATEGORY_DISPLAY.NAMES[tool.category]}</span>
					<span className="min-w-0 wrap-anywhere">{neighborNames.describe(tool.lender)}</span>
					{tool.lender.isTrustedLender && <span>Trusted Lender</span>}
				</>
			}
			status={<ToolStatus isOnLoan={tool.isOnLoan} />}
			actions={
				<ConfirmDialog
					trigger={
						<Button type="button" variant="destructive" size="small">
							Remove
						</Button>
					}
					title={`Remove ${tool.name}?`}
					description={
						"Neighbors no longer see it and open requests are declined. " +
						"An approved loan stays open until the tool is returned."
					}
					confirmLabel="Remove listing"
					cancelLabel="Keep listing"
					confirmVariant="destructive-solid"
					onConfirm={onRemove}
					describeError={(error) => errorMessages.describe(error)}
					className="wrap-anywhere"
				/>
			}
		/>
	);
}
