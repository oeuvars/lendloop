"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";
import { flushSync } from "react-dom";
import { Button, buttonVariants } from "@/components/ui/button";
import { classNames } from "@/components/ui/class-names";
import { Field, useFieldControl } from "@/components/ui/field";
import { PhotoPicture } from "@/components/ui/tool/photo-picture";
import { photos } from "@/lib/photos";
import type { ToolPhoto } from "../../../shared/types";
import { PICTURE_FIELD } from "./constants";
import type { PictureActivity, PictureReading } from "./types";

type PictureControlProps = Omit<PictureActivity, "problem"> & {
	/** The picture of the draft: a saved one, a chosen one or none. */
	photo: ToolPhoto | null;
	/** While a save is on its way, nothing can be chosen or taken away. */
	isDisabled: boolean;
	onChoose: (file: File) => Promise<PictureReading | null>;
	onRemove: () => void;
};

/**
 * The square that shows the picture, its words and its buttons, under one real file input. The input is
 * invisible and lies over all of them but "Remove", so a click opens the picker, a phone offers its camera
 * and a file can be dropped there. The button that stands for it only shows its focus and hover.
 */
function PictureControl({
	photo,
	isReading,
	percentSent,
	isDisabled,
	onChoose,
	onRemove,
}: PictureControlProps) {
	const statusId = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const [announcement, setAnnouncement] = useState("");
	const isSending = percentSent !== null;
	const status = isSending
		? `${PICTURE_FIELD.SENDING} ${percentSent}%`
		: isReading
			? PICTURE_FIELD.READING
			: photo && (photos.isPrepared(photo) ? photo.fileName : PICTURE_FIELD.SAVED);
	const control = useFieldControl({ "aria-describedby": status ? statusId : undefined });

	// Sending is announced instead of the last choice, which would otherwise be read again after it.
	if (isSending && announcement) setAnnouncement("");

	async function choose(event: ChangeEvent<HTMLInputElement>) {
		const input = event.target;
		const file = input.files?.[0];
		if (!file) return;

		setAnnouncement("");
		const reading = await onChoose(file);
		if (reading && "picture" in reading) {
			setAnnouncement(PICTURE_FIELD.CHOSEN.replace("{name}", file.name));
		} else {
			// A file that was not taken is not the input's choice either.
			input.value = "";
		}
	}

	function remove() {
		flushSync(onRemove);
		setAnnouncement(PICTURE_FIELD.REMOVED);
		// The button is gone, so the focus goes to the input.
		if (inputRef.current) {
			inputRef.current.value = "";
			inputRef.current.focus();
		}
	}

	const face = (label: string) => (
		<span
			aria-hidden="true"
			data-slot="picture-choose"
			className={classNames(
				buttonVariants({ variant: "secondary", size: "small" }),
				"group-has-[input:disabled]/picture:opacity-40 group-has-[input:focus-visible]/picture:outline-2 group-has-[input:focus-visible]/picture:outline-offset-3 group-has-[input:focus-visible]/picture:outline-ink group-has-[input:hover:enabled]/picture:opacity-85 motion-safe:group-has-[input:active:enabled]/picture:scale-[0.96]",
			)}
		>
			{label}
		</span>
	);

	return (
		<>
			<div data-slot="picture-control" className="group/picture relative flex w-fit max-w-full items-center gap-4">
				<input
					ref={inputRef}
					type="file"
					accept={PICTURE_FIELD.ACCEPT}
					disabled={isDisabled}
					// Emptied before the picker opens, so that choosing the same file again is a change.
					onClick={(event) => {
						event.currentTarget.value = "";
					}}
					onChange={choose}
					className="absolute inset-0 z-1 size-full cursor-pointer opacity-0 file:cursor-pointer disabled:cursor-default"
					aria-label={photo ? PICTURE_FIELD.REPLACE_NAME : PICTURE_FIELD.CHOOSE}
					{...control}
				/>
				{photo ? (
					<PhotoPicture photo={photo} size="small" className="size-20 shrink-0 object-cover" />
				) : (
					<span className="size-20 shrink-0 border border-dashed border-ink-muted" />
				)}
				<div className="grid min-w-0 justify-items-start gap-2">
					{status && (
						<p id={statusId} className="max-w-full truncate text-small tabular-nums">
							{status}
						</p>
					)}
					{isSending && (
						<div
							role="progressbar"
							aria-label={PICTURE_FIELD.SENDING_ANNOUNCEMENT}
							aria-valuemin={0}
							aria-valuemax={100}
							aria-valuenow={percentSent}
							className="-mt-1 h-0.5 w-40 max-w-full bg-rule"
						>
							<div
								className="h-full w-full origin-left bg-ink motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-linear"
								style={{ transform: `scaleX(${percentSent / 100})` }}
							/>
						</div>
					)}
					{photo ? (
						<div className="flex gap-2">
							{face(PICTURE_FIELD.REPLACE)}
							<Button
								type="button"
								variant="secondary"
								size="small"
								disabled={isDisabled}
								onClick={remove}
								aria-label={PICTURE_FIELD.REMOVE_NAME}
								// Above the input, which would take the click.
								className="z-2"
							>
								{PICTURE_FIELD.REMOVE}
							</Button>
						</div>
					) : (
						!isReading && !isSending && face(PICTURE_FIELD.CHOOSE)
					)}
				</div>
			</div>
			<p aria-live="polite" className="sr-only">
				{isSending ? PICTURE_FIELD.SENDING_ANNOUNCEMENT : announcement}
			</p>
		</>
	);
}

/** The field "Picture" of a listing. */
export function PictureField({ problem, ...props }: PictureControlProps & Pick<PictureActivity, "problem">) {
	return (
		<Field label={PICTURE_FIELD.LABEL} error={problem} isOptional>
			<PictureControl {...props} />
		</Field>
	);
}
