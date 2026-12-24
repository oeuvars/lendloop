// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EnvFile } from "./index.ts";

describe("EnvFile", () => {
	let folder: string;
	let path: string;

	beforeEach(() => {
		folder = mkdtempSync(join(tmpdir(), "env-file-"));
		path = join(folder, ".env");
	});

	afterEach(() => {
		rmSync(folder, { recursive: true, force: true });
	});

	function readAfterSetting(content: string, name: string, value: string): string {
		writeFileSync(path, content);
		const envFile = EnvFile.read(path);
		envFile.set(name, value);
		envFile.save();
		return readFileSync(path, "utf8");
	}

	it("says how to create a missing file", () => {
		expect(() => EnvFile.read(path)).toThrow("cp .env.example .env");
	});

	it("reads quoted, exported, commented and blank values", () => {
		writeFileSync(path, "A=\"x # y\"\nexport B= two \nC=three # note\nD=\nE=''\n");
		const envFile = EnvFile.read(path);
		expect(["A", "B", "C", "D", "E", "F"].map((name) => envFile.get(name))).toEqual([
			"x # y",
			"two",
			"three",
			"",
			"",
			"",
		]);
	});

	it("changes only the assigned line", () => {
		const content = "# heading\nFIRST=1\n\nSECRET=\nSECRET_PREVIOUS=\n";
		expect(readAfterSetting(content, "SECRET", "abc")).toBe(
			"# heading\nFIRST=1\n\nSECRET=abc\nSECRET_PREVIOUS=\n",
		);
	});

	it("keeps Windows line endings", () => {
		expect(readAfterSetting("A=1\r\nSECRET=\r\nB=2\r\n", "SECRET", "abc")).toBe(
			"A=1\r\nSECRET=abc\r\nB=2\r\n",
		);
	});

	it("keeps a comment behind a blank value", () => {
		expect(readAfterSetting("SECRET= # generated\n", "SECRET", "abc")).toBe(
			"SECRET=abc # generated\n",
		);
	});

	it("keeps the export keyword", () => {
		expect(readAfterSetting("export SECRET=\"\"\n", "SECRET", "abc")).toBe("export SECRET=abc\n");
	});

	it("changes the last assignment, which is the one in effect", () => {
		expect(readAfterSetting("SECRET=old\nSECRET=\n", "SECRET", "abc")).toBe(
			"SECRET=old\nSECRET=abc\n",
		);
	});

	it("appends a variable the file does not name", () => {
		expect(readAfterSetting("A=1", "SECRET", "abc")).toBe("A=1\nSECRET=abc\n");
	});
});
