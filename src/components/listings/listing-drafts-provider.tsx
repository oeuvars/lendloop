"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { tools } from "@/lib/tools";
import type { ListingDraft } from "@/lib/tools/types";
import type { DraftKey, ListingDraftStore } from "./types";

const ListingDraftsContext = createContext<ListingDraftStore | null>(null);

/**
 * Holds the drafts above the pages of the section, so typed text outlasts a look at another listing and
 * the list can name the new one.
 */
export function ListingDraftsProvider({ children }: { children: ReactNode }) {
	const [drafts, setDrafts] = useState<Record<string, ListingDraft | undefined>>({});
	const [sendingKeys, setSendingKeys] = useState<readonly DraftKey[]>([]);

	const store = useMemo<ListingDraftStore>(
		() => ({
			draftOf: (key) => drafts[key],
			isSending: (key) => sendingKeys.includes(key),
			change(key, { changes, saved }) {
				setDrafts((current) => {
					const draft = { ...(current[key] ?? saved), ...changes };
					// While a save is on its way, what is saved is about to change.
					const isUntouched = !sendingKeys.includes(key) && tools.isSameDraft(draft, saved);

					return { ...current, [key]: isUntouched ? undefined : draft };
				});
			},
			drop(key) {
				setDrafts((current) => ({ ...current, [key]: undefined }));
			},
			startSending(key) {
				setSendingKeys((current) => [...current, key]);
			},
			stopSending(key, success) {
				setSendingKeys((current) => current.filter((other) => other !== key));
				if (!success) return;

				setDrafts((current) => {
					const draft = current[key];
					const isSent = draft !== undefined && tools.isSameDraft(draft, success.sent);

					return isSent ? { ...current, [key]: undefined } : current;
				});
			},
		}),
		[drafts, sendingKeys],
	);

	return <ListingDraftsContext value={store}>{children}</ListingDraftsContext>;
}

export function useListingDrafts() {
	const store = useContext(ListingDraftsContext);
	if (!store) throw new Error("useListingDrafts needs a ListingDraftsProvider above it.");

	return store;
}
