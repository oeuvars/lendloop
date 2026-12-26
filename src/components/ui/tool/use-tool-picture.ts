"use client";

import { useState } from "react";
import { toolPictures } from "@/lib/tool-pictures";
import type { PicturedTool } from "@/lib/tool-pictures/types";

/**
 * The picture that stands for a tool here. Whatever draws a photo calls `reportFailure` with its address
 * when it does not load, and the next picture in line takes its place.
 */
export function useToolPicture(tool: PicturedTool) {
	const [failedAddress, setFailedAddress] = useState<string | null>(null);

	return { picture: toolPictures.of(tool, { failedAddress }), reportFailure: setFailedAddress };
}
