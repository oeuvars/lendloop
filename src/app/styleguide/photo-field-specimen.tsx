"use client";

import { PictureField } from "@/components/listings/picture-field";
import { PHOTO_PROBLEMS } from "@/lib/photos/constants";
import type { PreparedPicture } from "@/lib/photos/types";
import { SAMPLE_PHOTOS } from "./constants";

/** The field "Picture" in each of its states, holding still. */
export function PhotoFieldSpecimen() {
	const chosen: PreparedPicture = {
		...SAMPLE_PHOTOS.WIDE,
		files: { large: new Blob(), small: new Blob() },
		fileName: "IMG_20270111_hedge_trimmer_in_the_back_of_the_shed.jpg",
	};
	const atRest = {
		photo: null,
		isReading: false,
		percentSent: null,
		problem: null,
		isDisabled: false,
		onChoose: async () => null,
		onRemove: () => {},
	};

	return (
		<div className="flex max-w-85 flex-col gap-6">
			<PictureField {...atRest} />
			<PictureField {...atRest} isReading />
			<PictureField {...atRest} photo={chosen} />
			<PictureField {...atRest} photo={SAMPLE_PHOTOS.TALL} />
			<PictureField {...atRest} photo={chosen} percentSent={40} isDisabled />
			<PictureField {...atRest} photo={chosen} problem={PHOTO_PROBLEMS["upload-failed"]} />
			<PictureField {...atRest} problem={PHOTO_PROBLEMS["too-large"]} />
		</div>
	);
}
