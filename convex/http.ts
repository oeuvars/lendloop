import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { AUTOMATION_ROUTES } from "./constants";
import { LendLoop } from "./model";

// Every route here is public and authenticates by signature inside the Gateway.
const http = httpRouter();

http.route({
	path: AUTOMATION_ROUTES.OVERDUE,
	method: "GET",
	handler: httpAction(async (ctx, request) => LendLoop.makeGateway(ctx).overdue(request)),
});

http.route({
	path: AUTOMATION_ROUTES.CLAIM,
	method: "POST",
	handler: httpAction(async (ctx, request) => LendLoop.makeGateway(ctx).claim(request)),
});

http.route({
	path: AUTOMATION_ROUTES.RESULT,
	method: "POST",
	handler: httpAction(async (ctx, request) => LendLoop.makeGateway(ctx).result(request)),
});

http.route({
	path: AUTOMATION_ROUTES.FAILURES,
	method: "POST",
	handler: httpAction(async (ctx, request) => LendLoop.makeGateway(ctx).failure(request)),
});

export default http;
