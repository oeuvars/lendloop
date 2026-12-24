import { STATUS_DISPLAY } from "@/components/ui/constants";
import { StatusText } from "@/components/ui/status-text";

/** Whether a tool is free to borrow today. */
export function ToolStatus({ isOnLoan }: { isOnLoan: boolean }) {
	const { label, tone } = STATUS_DISPLAY.TOOL[isOnLoan ? "on-loan" : "available"];

	return <StatusText tone={tone}>{label}</StatusText>;
}
