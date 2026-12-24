"use client";

import { catchError, type ErrorInfo } from "next/error";
import { errorMessages } from "@/lib/errors";
import { AdminOnly } from "./admin-only";

// A query can be refused just before the live profile says the person is no longer an admin.
// Every other failure goes on to the page's own error view.
function AdminRefusal(props: Record<string, unknown>, { error }: ErrorInfo) {
	if (errorMessages.codeOf(error) !== "FORBIDDEN") throw error;

	return <AdminOnly />;
}

export const AdminRefusalBoundary = catchError(AdminRefusal);
