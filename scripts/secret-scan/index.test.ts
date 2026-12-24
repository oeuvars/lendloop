// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SecretScan } from "./index.ts";

describe("SecretScan", () => {
	// Fakes are joined at run time, so this file holds nothing a scanner would flag.
	const FAKES = {
		privateKey: ["-----BEGIN", "PRIVATE KEY-----"].join(" "),
		jsonWebToken: ["eyJhbGciOiJIUzI1NiJ9", "eyJzdWIiOiIxMjM0In0", "c2lnbmF0dXJl"].join("."),
		stripe: ["sk", "live", "4eC39HqLyjWZ"].join("_"),
		github: ["ghp", "16C7e42F292c6912E7710c838347Ae17"].join("_"),
		slack: ["xoxb", "1234567890", "abcdefghij"].join("-"),
		aws: ["AKIA", "IOSFODNN7EXAMPLE"].join(""),
		passwordUrl: ["smtp://mailer:", "hunter2@mail.example.com"].join(""),
		hex: "9f86d081884c7d65".concat("9a2feaa0c55ad015"),
		base64: "Zm9vQmFyMTIzNDU2Nzg5".concat("MHF3ZXJ0eVVJT1BBU0RG"),
	};

	let folder: string;

	beforeEach(() => {
		folder = mkdtempSync(join(tmpdir(), "secret-scan-"));
	});

	afterEach(() => {
		rmSync(folder, { recursive: true, force: true });
	});

	function scan(workflow: Record<string, unknown>) {
		writeFileSync(join(folder, "workflow.json"), JSON.stringify({ active: false, ...workflow }));
		return new SecretScan().scan(folder);
	}

	function scanNode(node: Record<string, unknown>) {
		return scan({ nodes: [{ name: "Sign", type: "n8n-nodes-base.crypto", ...node }] });
	}

	it("fails on a folder without workflows", () => {
		expect(new SecretScan().scan(folder)).toHaveLength(1);
		expect(new SecretScan().scan(join(folder, "absent"))).toHaveLength(1);
	});

	it("fails on invalid JSON without quoting it", () => {
		writeFileSync(join(folder, "broken.json"), `{"secret": ${FAKES.hex}`);
		const findings = new SecretScan().scan(folder);
		expect(findings).toEqual([{ file: "broken.json", path: "", reason: "not valid JSON" }]);
	});

	it("passes what an exported workflow normally holds", () => {
		const workflow = {
			id: "deliver-notification",
			meta: { instanceId: FAKES.hex + FAKES.hex },
			nodes: [
				{
					id: "0c1d2e3f-4a5b-6c7d-8e9f-0a1b2c3d4e5f",
					name: "Claim the notification",
					type: "n8n-nodes-base.httpRequest",
					credentials: { crypto: { id: "n8n-to-convex", name: "n8n to Convex signing secret" } },
					parameters: {
						url: "={{ $env.CONVEX_SITE_URL }}/automation/notifications/claim",
						headerParameters: {
							parameters: [{ name: "Authorization", value: "={{ $json.signature }}" }],
						},
					},
				},
			],
		};
		expect(scan(workflow)).toEqual([]);
	});

	it("fails on the owner's details in a raw export without printing them", () => {
		const shared = [{ role: "workflow:owner", project: { name: "Asha Rao <asha@example.com>" } }];
		const findings = scan({ nodes: [], shared });
		expect(findings).toEqual([
			{ file: "workflow.json", path: "shared", reason: "field of a raw export, remove it" },
		]);
	});

	it.each([true, undefined])("fails when active is %s", (active) => {
		expect(scan({ nodes: [], active })).toMatchObject([{ path: "active" }]);
	});

	it("fails on a list of workflows", () => {
		writeFileSync(join(folder, "all.json"), JSON.stringify([{ active: false, nodes: [] }]));
		expect(new SecretScan().scan(folder)).toMatchObject([{ reason: "not a single workflow" }]);
	});

	it.each(Object.entries(FAKES))("finds a %s without printing it", (_, fake) => {
		const findings = scanNode({ parameters: { jsCode: `const value = "${fake}";` } });
		expect(findings).toMatchObject([
			{ file: "workflow.json", node: "Sign", path: "nodes[0].parameters.jsCode" },
		]);
		expect(JSON.stringify(findings)).not.toContain(fake);
	});

	it.each(["password", "secret", "hmacSecret", "token", "apiKey", "private_key", "Authorization"])(
		"finds a literal under %s",
		(key) => {
			expect(scanNode({ parameters: { [key]: "plain words" } })).toMatchObject([
				{ path: `nodes[0].parameters.${key}` },
			]);
		},
	);

	it("finds a literal in a name and value pair", () => {
		const parameters = { headers: [{ name: "X-Api-Key", value: "plain words" }] };
		expect(scanNode({ parameters })).toMatchObject([{ path: "nodes[0].parameters.headers[0].value" }]);
	});

	it("treats an expression without a lookup as a literal", () => {
		expect(scanNode({ parameters: { token: "=plain words" } })).toHaveLength(1);
	});

	it("accepts an empty value under a secret name", () => {
		expect(scanNode({ parameters: { token: "" } })).toEqual([]);
	});

	it("finds credential content in a node", () => {
		const credentials = { smtp: { id: "smtp", name: "Outgoing mail", data: "x" } };
		expect(scanNode({ credentials })).toMatchObject([{ path: "nodes[0].credentials.smtp.data" }]);
	});

	it.each([
		"={{ $env.CONVEX_TO_N8N_SECRET }}",
		"={{ $env['N8N_TO_CONVEX_SECRET_PREVIOUS'] }}",
		'return $env["MAIL_PASSWORD"];',
		"={{ $env.STRIPE_KEY }}",
		"={{ $env.API_TOKEN }}",
	])("finds the environment read in %s", (value) => {
		expect(scanNode({ parameters: { value } })).toMatchObject([
			{ reason: "reads a secret from the environment" },
		]);
	});

	it("does not print a node name that is itself a credential", () => {
		const findings = scan({ nodes: [{ name: FAKES.stripe, type: "n8n-nodes-base.noOp" }] });
		expect(findings.length).toBeGreaterThan(0);
		expect(JSON.stringify(findings)).not.toContain(FAKES.stripe);
	});
});
