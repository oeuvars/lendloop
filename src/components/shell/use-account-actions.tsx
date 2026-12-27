"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import type { Icon } from "@tabler/icons-react";
import { neighborNames } from "@/lib/neighbors";
import { themePreference } from "@/lib/theme";
import { THEME_PREFERENCE } from "@/lib/theme/constants";
import { ACCOUNT_ACTIONS, SIDEBAR_ICONS, THEME_ACTIONS } from "./constants";
import { useProfile } from "./use-profile";
import { useTheme } from "./use-theme";

function ActionIcon({ icon: Drawing }: { icon: Icon }) {
	return (
		<Drawing
			size={SIDEBAR_ICONS.SIZE}
			stroke={SIDEBAR_ICONS.STROKE_WIDTH}
			aria-hidden="true"
			focusable="false"
			className="shrink-0"
		/>
	);
}

/**
 * What the account menus offer: the account dialog, the two themes that are not in use, and sign out.
 */
export function useAccountActions() {
	const clerk = useClerk();
	const { user } = useUser();
	const profile = useProfile();
	const current = useTheme();
	// Clerk's own stand-in for a missing photo is a purple gradient, so the initial replaces it.
	const avatar = user?.hasImage
		? {}
		: {
				avatarBox: { "--initial": JSON.stringify(neighborNames.initialOf(profile)) },
				avatarImage: "hidden",
			};
	const themes = THEME_PREFERENCE.CHOICES.filter((choice) => choice !== current).map((choice) => ({
		id: choice,
		label: THEME_ACTIONS[choice].label,
		icon: <ActionIcon icon={THEME_ACTIONS[choice].icon} />,
		run: () => themePreference.choose(choice),
	}));

	return {
		manage: {
			id: "manage",
			label: ACCOUNT_ACTIONS.MANAGE.label,
			icon: <ActionIcon icon={ACCOUNT_ACTIONS.MANAGE.icon} />,
			run: () => clerk.openUserProfile({ appearance: { elements: avatar } }),
		},
		themes,
		signOut: {
			id: "sign-out",
			label: ACCOUNT_ACTIONS.SIGN_OUT.label,
			icon: <ActionIcon icon={ACCOUNT_ACTIONS.SIGN_OUT.icon} />,
			run: () => void clerk.signOut(),
		},
		email: user?.primaryEmailAddress?.emailAddress,
	};
}
