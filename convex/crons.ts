import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";
import { DAY_CHECK, DISPATCH_POLICY, PHOTO_POLICY } from "./constants";

const crons = cronJobs();

crons.interval(
	"sweep notifications",
	{ minutes: DISPATCH_POLICY.SWEEP_INTERVAL_MINUTES },
	internal.automation.sweep,
	{},
);

crons.interval(
	"sweep photos",
	{ minutes: PHOTO_POLICY.SWEEP_INTERVAL_MINUTES },
	internal.photos.sweep,
	{},
);

crons.interval(
	"advance the community day",
	{ minutes: DAY_CHECK.INTERVAL_MINUTES },
	internal.day.advance,
	{},
);

export default crons;
