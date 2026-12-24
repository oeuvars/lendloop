import { describe, expect, it, vi } from "vitest";
import type { Profile } from "../../../shared/types";
import { Enrollment } from "./index";

describe("Enrollment", () => {
	const profile: Profile = {
		firstName: "Asha",
		lastInitial: "R",
		email: "asha@example.com",
		role: "user",
		isTrustedLender: false,
	};

	it("sends one call for each session", async () => {
		const enrollment = new Enrollment();
		const send = vi.fn(async () => profile);

		await enrollment.request({ sessionId: "first", send });
		await enrollment.request({ sessionId: "first", send });
		expect(send).toHaveBeenCalledTimes(1);

		await enrollment.request({ sessionId: "second", send });
		expect(send).toHaveBeenCalledTimes(2);
	});

	it("sends again after a failed call", async () => {
		const enrollment = new Enrollment();
		const send = vi.fn(async () => profile).mockRejectedValueOnce(new Error("offline"));

		await expect(enrollment.request({ sessionId: "first", send })).rejects.toThrow("offline");
		await expect(enrollment.request({ sessionId: "first", send })).resolves.toBe(profile);
		expect(send).toHaveBeenCalledTimes(2);
	});
});
