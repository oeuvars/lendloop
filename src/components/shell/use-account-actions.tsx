"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { GLYPH } from "@/components/ui/constants";
import { neighborNames } from "@/lib/neighbors";
import { themePreference } from "@/lib/theme";
import { THEME_PREFERENCE } from "@/lib/theme/constants";
import { ACCOUNT_ACTIONS, THEME_ACTIONS } from "./constants";
import { useProfile } from "./use-profile";
import { useTheme } from "./use-theme";

function ActionGlyph({ path }: { path: string }) {
	return (
		<svg
			viewBox={`0 0 ${GLYPH.GRID} ${GLYPH.GRID}`}
			width={GLYPH.GRID}
			height={GLYPH.GRID}
			fill="none"
			stroke="currentColor"
			strokeWidth={GLYPH.STROKE_WIDTH}
			strokeLinecap="square"
			aria-hidden="true"
			focusable="false"
			className="shrink-0"
		>
			<path d={path} />
		</svg>
	);
}

/**
 * What the account menus offer, in order: the account dialog, the two themes that are not in use, and
 * sign out.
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
		icon: <ActionGlyph path={THEME_ACTIONS[choice].path} />,
		run: () => themePreference.choose(choice),
	}));

	return [
		{
			id: "manage",
			label: ACCOUNT_ACTIONS.MANAGE.label,
			icon: <ActionGlyph path={ACCOUNT_ACTIONS.MANAGE.path} />,
			run: () => clerk.openUserProfile({ appearance: { elements: avatar } }),
		},
		...themes,
		{
			id: "sign-out",
			label: ACCOUNT_ACTIONS.SIGN_OUT.label,
			icon: <ActionGlyph path={ACCOUNT_ACTIONS.SIGN_OUT.path} />,
			run: () => void clerk.signOut(),
		},
	];
}
