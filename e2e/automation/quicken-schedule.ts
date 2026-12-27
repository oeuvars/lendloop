import { readFileSync, writeFileSync } from "node:fs";
import { AUTOMATION } from "./constants.ts";

// Rewrites the checkout's copy of the reminder workflow to run every few seconds, so a test can
// watch it run. Only CI's throwaway checkout may be rewritten.
if (process.env.GITHUB_ACTIONS !== "true") throw new Error("This rewrites a workflow, so it runs only in CI.");

const workflow: { nodes: { parameters: { rule?: { interval: { expression?: string }[] } } }[] } = JSON.parse(
	readFileSync(AUTOMATION.SCHEDULE_FILE, "utf8"),
);
const schedules = workflow.nodes.flatMap(({ parameters }) => parameters.rule?.interval ?? []);
if (schedules.length !== 1) throw new Error(`Expected one schedule, found ${schedules.length}.`);
schedules[0].expression = AUTOMATION.QUICK_SCHEDULE;
writeFileSync(AUTOMATION.SCHEDULE_FILE, JSON.stringify(workflow, null, "\t"));
