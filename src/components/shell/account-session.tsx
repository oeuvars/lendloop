"use client";

import { useMutation, useQuery_experimental } from "convex/react";
import { useEffect, useState, type ReactNode } from "react";
import { enrollment } from "@/lib/enrollment";
import { errorMessages } from "@/lib/errors";
import { api } from "../../../convex/_generated/api";
import type { Profile } from "../../../shared/types";
import { AccountProblem } from "./account-problem";
import { ProfileContext } from "./use-profile";

/** Creates or refreshes the account of one session, then provides its live profile. */
export function AccountSession({
	sessionId,
	placeholder,
	children,
}: {
	sessionId: string;
	/** Shows while the account is on its way. */
	placeholder: ReactNode;
	children: ReactNode;
}) {
	const ensureUser = useMutation(api.users.ensure);
	const [enrolled, setEnrolled] = useState<Profile | null>(null);
	const [failure, setFailure] = useState<{ error: unknown } | null>(null);
	const [attempt, setAttempt] = useState(0);
	// A failed query does not throw here, so the page stays, with the profile that `ensure` returned.
	const liveProfile = useQuery_experimental({ query: api.users.me, args: enrolled ? {} : "skip" });

	useEffect(() => {
		let isCurrent = true;
		enrollment.request({ sessionId, send: () => ensureUser() }).then(
			(profile) => {
				if (isCurrent) setEnrolled(profile);
			},
			(error: unknown) => {
				if (isCurrent) setFailure({ error });
			},
		);

		return () => {
			isCurrent = false;
		};
	}, [sessionId, attempt, ensureUser]);

	if (enrolled) {
		const profile = liveProfile.status === "success" ? liveProfile.data : enrolled;

		return <ProfileContext value={profile}>{children}</ProfileContext>;
	}
	if (!failure) return placeholder;

	return (
		<AccountProblem
			title="We could not open your account"
			onRetry={() => {
				setFailure(null);
				setAttempt(attempt + 1);
			}}
		>
			{errorMessages.codeOf(failure.error) === "INVALID_INPUT"
				? "Your account has no email address. Sign out and sign in with an account that has one."
				: errorMessages.describe(failure.error)}
		</AccountProblem>
	);
}
