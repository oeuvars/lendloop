"use client";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { errorMessages } from "@/lib/errors";

/** A query that the server refused, shown inside the frame. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
	return (
		<Notice
			tone="alert"
			title="This page could not load"
			className="max-w-md"
			action={
				<Button variant="secondary" onClick={() => retry()}>
					Try again
				</Button>
			}
		>
			{errorMessages.describe(error)}
		</Notice>
	);
}
