"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { Skeleton } from "@/components/ui/skeleton";
import { neighborNames } from "@/lib/neighbors";
import { themePreference } from "@/lib/theme";
import { THEME_PREFERENCE } from "@/lib/theme/constants";
import { ACCOUNT_MENU, THEME_ACTIONS } from "./constants";
import { ThemeGlyph } from "./theme-glyph";
import { useProfile } from "./use-profile";
import { useTheme } from "./use-theme";

/** Account, sign out, and the two themes that are not in use. */
export function AccountMenu() {
	const current = useTheme();
	const profile = useProfile();
	const { user } = useUser();
	// Clerk's own stand-in for a missing photo is a purple gradient, so the initial replaces it.
	const avatar = user?.hasImage
		? {}
		: {
				avatarBox: { "--initial": JSON.stringify(neighborNames.initialOf(profile)) },
				avatarImage: "hidden",
			};

	return (
		<UserButton
			appearance={{ elements: { ...ACCOUNT_MENU.ELEMENTS, ...avatar } }}
			userProfileProps={{ appearance: { elements: avatar } }}
			fallback={
				<span className="flex size-11 items-center justify-center">
					<Skeleton className="size-7 rounded-full" />
				</span>
			}
		>
			<UserButton.MenuItems>
				{THEME_PREFERENCE.CHOICES.filter((choice) => choice !== current).map((choice) => (
					<UserButton.Action
						key={choice}
						label={THEME_ACTIONS[choice].label}
						labelIcon={<ThemeGlyph theme={choice} />}
						onClick={() => themePreference.choose(choice)}
					/>
				))}
			</UserButton.MenuItems>
		</UserButton>
	);
}
