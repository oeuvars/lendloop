"use client";

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { photos } from "@/lib/photos";
import { tools } from "@/lib/tools";
import type { KeptDraft, ListingDraft } from "@/lib/tools/types";
import { PICTURE_AT_REST } from "./constants";
import type { DraftKey, ListingDraftStore, PictureActivity, PictureReading } from "./types";

const ListingDraftsContext = createContext<ListingDraftStore | null>(null);

/**
 * Holds the drafts above the pages of the section, so typed text and a chosen picture outlast a look at
 * another listing and the list can name the new one.
 */
export function ListingDraftsProvider({ children }: { children: ReactNode }) {
	const [drafts, setDrafts] = useState<Record<string, KeptDraft | undefined>>({});
	const [sendingKeys, setSendingKeys] = useState<readonly DraftKey[]>([]);
	const [pictures, setPictures] = useState<Record<string, PictureActivity | undefined>>({});
	// The newest reading of each draft. An older one that ends late finds another here and changes nothing.
	const readingsRef = useRef(new Map<DraftKey, Promise<PictureReading | null>>());

	const store = useMemo<ListingDraftStore>(() => {
		function change(key: DraftKey, edit: { changes: Partial<KeptDraft>; saved: ListingDraft }) {
			setDrafts((current) => ({
				...current,
				[key]: tools.changedDraft(current[key], { ...edit, isSending: sendingKeys.includes(key) }),
			}));
		}

		function notePicture(key: DraftKey, activity: Partial<PictureActivity>) {
			setPictures((current) => ({
				...current,
				[key]: { ...(current[key] ?? PICTURE_AT_REST), ...activity },
			}));
		}

		return {
			draftOf: (key) => drafts[key],
			isSending: (key) => sendingKeys.includes(key),
			change,
			drop(key) {
				readingsRef.current.delete(key);
				setDrafts((current) => ({ ...current, [key]: undefined }));
				setPictures((current) => ({ ...current, [key]: undefined }));
			},
			startSending(key) {
				setSendingKeys((current) => [...current, key]);
			},
			stopSending(key, success) {
				setSendingKeys((current) => current.filter((other) => other !== key));
				notePicture(key, { percentSent: null, ...(success && { problem: null }) });
				if (!success) return;

				setDrafts((current) => ({
					...current,
					[key]: tools.draftAfterSending(current[key], success.sent),
				}));
			},
			pictureOf: (key) => pictures[key] ?? PICTURE_AT_REST,
			notePicture,
			choosePicture(key, { file, saved }) {
				notePicture(key, { isReading: true, problem: null });
				const reading: Promise<PictureReading | null> = photos.prepare(file).then(
					(picture) => {
						if (readingsRef.current.get(key) !== reading) return null;

						readingsRef.current.delete(key);
						change(key, { changes: { photo: picture }, saved });
						notePicture(key, { isReading: false });
						return { picture };
					},
					(error: unknown) => {
						if (readingsRef.current.get(key) !== reading) return null;

						readingsRef.current.delete(key);
						// `prepare` throws nothing without a sentence.
						const problem = photos.problemOf(error) ?? "";
						notePicture(key, { isReading: false, problem });
						return { problem };
					},
				);
				readingsRef.current.set(key, reading);

				return reading;
			},
			readingOf: (key) => readingsRef.current.get(key),
			removePicture(key, { saved }) {
				readingsRef.current.delete(key);
				notePicture(key, { isReading: false, problem: null });
				change(key, { changes: { photo: null }, saved });
			},
		};
	}, [drafts, sendingKeys, pictures]);

	return <ListingDraftsContext value={store}>{children}</ListingDraftsContext>;
}

export function useListingDrafts() {
	const store = useContext(ListingDraftsContext);
	if (!store) throw new Error("useListingDrafts needs a ListingDraftsProvider above it.");

	return store;
}
