"use client";

import { catchError, type ErrorInfo } from "next/error";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Notice } from "@/components/ui/notice";
import { errorMessages } from "@/lib/errors";
import { paths } from "@/lib/routes";
import { useIsAccountPending } from "./pending-frame";
import { useProfile } from "./use-profile";
import { WidePane } from "./wide-pane";

/** What anyone but an admin sees on an admin page. */
function AdminRefusal() {
	return (
		<WidePane>
			<Notice
				title={<Heading>Only an admin can open this page</Heading>}
				className="max-w-md"
				action={
					<Button asChild variant="secondary" size="small">
						<Link href={paths.tools()}>Go to Tools</Link>
					</Button>
				}
			>
				Your account does not have the admin role.
			</Notice>
		</WidePane>
	);
}

// A query can be refused just before the live profile says the person is no longer an admin.
// Every other failure goes on to the page's own error view.
function CaughtRefusal(props: Record<string, unknown>, { error }: ErrorInfo) {
	if (errorMessages.codeOf(error) !== "FORBIDDEN") throw error;

	return <AdminRefusal />;
}

const RefusalBoundary = catchError(CaughtRefusal);

function RoleGate({ children }: { children: ReactNode }) {
	const { role } = useProfile();

	if (role !== "admin") return <AdminRefusal />;

	return <RefusalBoundary>{children}</RefusalBoundary>;
}

/** The admin pages for an admin, and a notice for anyone else. */
export function AdminGate({ children }: { children: ReactNode }) {
	// Until the account is ready the panes of the page hold their places.
	return useIsAccountPending() ? children : <RoleGate>{children}</RoleGate>;
}
