"use client";

import { createContext, useContext } from "react";
import type { Profile } from "../../../shared/types";

export const ProfileContext = createContext<Profile | null>(null);

/** The signed-in person's account, kept live. Only for views inside the account gate. */
export function useProfile() {
	const profile = useContext(ProfileContext);
	if (!profile) throw new Error("useProfile needs the account gate above it.");

	return profile;
}
