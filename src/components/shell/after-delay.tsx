"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Shows `placeholder` for a while, then the children. */
export function AfterDelay({
	delayMs,
	placeholder,
	children,
}: {
	delayMs: number;
	placeholder: ReactNode;
	children: ReactNode;
}) {
	const [hasElapsed, setHasElapsed] = useState(false);

	useEffect(() => {
		const timer = setTimeout(() => setHasElapsed(true), delayMs);

		return () => clearTimeout(timer);
	}, [delayMs]);

	return hasElapsed ? children : placeholder;
}
