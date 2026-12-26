import { describe, expect, it } from "vitest";
import { toolRenders } from "@/lib/renders";
import type { ToolPhoto } from "../../../shared/types";
import { toolPictures } from "./index";

const photo: ToolPhoto = {
	large: "https://photos.test/a/large",
	small: "https://photos.test/a/small",
	width: 1200,
	height: 900,
};

const render = toolRenders.find("Cordless drill");

describe("toolPictures.of", () => {
	it("takes the lender's photo before the render of the name", () => {
		expect(toolPictures.of({ name: "Cordless drill", photo })).toEqual({ kind: "photo", photo });
	});

	it("takes the render of the name without a photo", () => {
		expect(toolPictures.of({ name: "Cordless drill", photo: null })).toEqual({ kind: "render", render });
	});

	it("is null without a photo and without a render", () => {
		expect(toolPictures.of({ name: "Tool without a render", photo: null })).toBeNull();
	});

	it.each([photo.large, photo.small])("counts a photo that did not load from %s as none", (failedAddress) => {
		expect(toolPictures.of({ name: "Cordless drill", photo }, { failedAddress })).toEqual({
			kind: "render",
			render,
		});
		expect(toolPictures.of({ name: "Tool without a render", photo }, { failedAddress })).toBeNull();
	});

	it("tries a new address again", () => {
		const replaced = { ...photo, large: "https://photos.test/b/large", small: "https://photos.test/b/small" };

		expect(toolPictures.of({ name: "Tool without a render", photo: replaced }, { failedAddress: photo.large })).toEqual({
			kind: "photo",
			photo: replaced,
		});
	});
});
