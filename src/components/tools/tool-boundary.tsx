"use client";

import { catchError, type ErrorInfo } from "next/error";
import { errorMessages } from "@/lib/errors";
import { MissingTool } from "./missing-tool";

function CaughtMissingTool({ toolId }: { toolId: string }, { error }: ErrorInfo) {
	// Anything but a missing tool is the pane's to report.
	if (errorMessages.codeOf(error) !== "NOT_FOUND") throw error;

	return <MissingTool toolId={toolId} />;
}

/** Shows that a tool is gone, for one opened by its address or in place. Key it with the tool's id. */
export const ToolBoundary = catchError(CaughtMissingTool);
