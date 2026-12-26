import { ConvexError } from "convex/values";
import { describe, expect, it, vi } from "vitest";
import { PHOTO } from "../../../shared/constants";
import type { StoredPhoto, ToolPhoto } from "../../../shared/types";
import { PHOTO_PREPARING, PHOTO_PROBLEMS } from "./constants";
import { PhotoFailure } from "./failure";
import { Photos } from "./index";
import type { PhotoProblem, PreparedPicture } from "./types";

const picture: PreparedPicture = {
	large: "data:image/webp;base64,AA==",
	small: "data:image/webp;base64,AQ==",
	width: 1200,
	height: 900,
	files: { large: new Blob(), small: new Blob() },
	fileName: "trimmer.jpg",
};

const ticket = { address: "https://photos.test/key", headers: {} };
const stored: StoredPhoto = { key: "key", width: 1200, height: 900, receipt: "receipt" };

function make() {
	const preparer = { prepare: vi.fn(async () => picture) };
	const uploader = { send: vi.fn(async () => stored) };

	return { preparer, uploader, photos: new Photos({ preparer, uploader }) };
}

const photoAt = (address: string): ToolPhoto => ({
	large: `${address}/${PHOTO.PARTS.LARGE}`,
	small: `${address}/${PHOTO.PARTS.SMALL}`,
	width: 1200,
	height: 900,
});

const file = (size: number) => ({ size, name: "trimmer.jpg" }) as File;

describe("Photos.prepare", () => {
	it("refuses a file over the limit before it is read", async () => {
		const { photos, preparer } = make();

		await expect(photos.prepare(file(PHOTO_PREPARING.FILE_MAX_BYTES + 1))).rejects.toMatchObject({
			problem: "too-large",
		});
		expect(preparer.prepare).not.toHaveBeenCalled();
		await expect(photos.prepare(file(PHOTO_PREPARING.FILE_MAX_BYTES))).resolves.toBe(picture);
	});

	it("calls whatever stops the browser unreadable", async () => {
		const { photos, preparer } = make();
		preparer.prepare.mockRejectedValue(new Error("decode"));

		await expect(photos.prepare(file(1))).rejects.toMatchObject({ problem: "unreadable" });
	});
});

describe("Photos.send", () => {
	it("uploads the two files with the ticket it reserved", async () => {
		const { photos, uploader } = make();

		await expect(photos.send(picture, { reserve: async () => ticket })).resolves.toBe(stored);
		expect(uploader.send).toHaveBeenCalledWith({ ticket, files: picture.files }, { onProgress: undefined });
	});

	it("says the hourly limit is reached", async () => {
		const { photos, uploader } = make();
		const reserve = async () => {
			throw new ConvexError({ code: "LIMIT_REACHED" });
		};

		await expect(photos.send(picture, { reserve })).rejects.toMatchObject({ problem: "too-many" });
		expect(uploader.send).not.toHaveBeenCalled();
	});

	it("passes on every other refusal of the ticket", async () => {
		const { photos } = make();
		const refusal = new ConvexError({ code: "NOT_FOUND" });

		await expect(
			photos.send(picture, {
				reserve: async () => {
					throw refusal;
				},
			}),
		).rejects.toBe(refusal);
	});
});

describe("Photos.sourceOf", () => {
	const reserve = async () => ticket;

	it("draws the sent picture from the browser's copy, in both sizes", async () => {
		const { photos } = make();
		await photos.send(picture, { reserve });

		const source = photos.sourceOf(photoAt(ticket.address));

		expect([source.large, source.small]).toEqual([picture.large, picture.small]);
	});

	it("passes on any other photo", async () => {
		const { photos } = make();
		const other = photoAt("https://photos.test/other");
		expect(photos.sourceOf(other)).toBe(other);

		await photos.send(picture, { reserve });

		expect(photos.sourceOf(other)).toBe(other);
		expect(photos.sourceOf(picture)).toBe(picture);
	});

	it("does not remember a picture that was not stored", async () => {
		const { photos, uploader } = make();
		uploader.send.mockRejectedValue(new PhotoFailure("upload-failed"));
		const unsent = photoAt(ticket.address);

		await expect(photos.send(picture, { reserve })).rejects.toBeInstanceOf(PhotoFailure);

		expect(photos.sourceOf(unsent)).toBe(unsent);
	});

	it("keeps one picture, the one sent last", async () => {
		const { photos } = make();
		const second = { ...picture, large: "data:image/webp;base64,Ag==" };
		const secondAddress = "https://photos.test/second";
		await photos.send(picture, { reserve });
		await photos.send(second, { reserve: async () => ({ ...ticket, address: secondAddress }) });

		const first = photoAt(ticket.address);

		expect(photos.sourceOf(first)).toBe(first);
		expect(photos.sourceOf(photoAt(secondAddress))).toBe(second);
	});
});

describe("Photos.problemOf", () => {
	it.each(Object.keys(PHOTO_PROBLEMS) as PhotoProblem[])("has the sentence for %s", (problem) => {
		expect(make().photos.problemOf(new PhotoFailure(problem))).toBe(PHOTO_PROBLEMS[problem]);
	});

	it("has none for a failure that is not the picture's", () => {
		expect(make().photos.problemOf(new ConvexError({ code: "NOT_FOUND" }))).toBeNull();
	});
});

describe("Photos.isPrepared", () => {
	it("tells a chosen picture from a saved one", () => {
		const { photos } = make();
		const saved = { large: "https://photos.test/a", small: "https://photos.test/b", width: 1, height: 1 };

		expect(photos.isPrepared(picture)).toBe(true);
		expect(photos.isPrepared(saved)).toBe(false);
		expect(photos.isPrepared(null)).toBe(false);
	});
});
