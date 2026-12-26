/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as automation from "../automation.js";
import type * as catalog from "../catalog.js";
import type * as constants from "../constants.js";
import type * as crons from "../crons.js";
import type * as day from "../day.js";
import type * as http from "../http.js";
import type * as lib_errors from "../lib/errors.js";
import type * as lib_functions from "../lib/functions.js";
import type * as lib_limiter from "../lib/limiter.js";
import type * as lib_log from "../lib/log.js";
import type * as lib_validators from "../lib/validators.js";
import type * as loans from "../loans.js";
import type * as model_audit_index from "../model/audit/index.js";
import type * as model_automation_gateway from "../model/automation/gateway.js";
import type * as model_automation_index from "../model/automation/index.js";
import type * as model_automation_monitor from "../model/automation/monitor.js";
import type * as model_automation_outbox from "../model/automation/outbox.js";
import type * as model_automation_redact from "../model/automation/redact.js";
import type * as model_automation_reminders from "../model/automation/reminders.js";
import type * as model_automation_types from "../model/automation/types.js";
import type * as model_automation_validators from "../model/automation/validators.js";
import type * as model_day_index from "../model/day/index.js";
import type * as model_demo_constants from "../model/demo/constants.js";
import type * as model_demo_index from "../model/demo/index.js";
import type * as model_demo_standIns from "../model/demo/standIns.js";
import type * as model_index from "../model/index.js";
import type * as model_loans_calendar from "../model/loans/calendar.js";
import type * as model_loans_index from "../model/loans/index.js";
import type * as model_loans_record from "../model/loans/record.js";
import type * as model_loans_views from "../model/loans/views.js";
import type * as model_photos_eraser from "../model/photos/eraser.js";
import type * as model_photos_index from "../model/photos/index.js";
import type * as model_photos_ledger from "../model/photos/ledger.js";
import type * as model_photos_service from "../model/photos/service.js";
import type * as model_photos_types from "../model/photos/types.js";
import type * as model_photos_validators from "../model/photos/validators.js";
import type * as model_tools_index from "../model/tools/index.js";
import type * as model_types from "../model/types.js";
import type * as model_users_index from "../model/users/index.js";
import type * as photos from "../photos.js";
import type * as seed from "../seed.js";
import type * as testing_constants from "../testing/constants.js";
import type * as testing_types from "../testing/types.js";
import type * as tools from "../tools.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  automation: typeof automation;
  catalog: typeof catalog;
  constants: typeof constants;
  crons: typeof crons;
  day: typeof day;
  http: typeof http;
  "lib/errors": typeof lib_errors;
  "lib/functions": typeof lib_functions;
  "lib/limiter": typeof lib_limiter;
  "lib/log": typeof lib_log;
  "lib/validators": typeof lib_validators;
  loans: typeof loans;
  "model/audit/index": typeof model_audit_index;
  "model/automation/gateway": typeof model_automation_gateway;
  "model/automation/index": typeof model_automation_index;
  "model/automation/monitor": typeof model_automation_monitor;
  "model/automation/outbox": typeof model_automation_outbox;
  "model/automation/redact": typeof model_automation_redact;
  "model/automation/reminders": typeof model_automation_reminders;
  "model/automation/types": typeof model_automation_types;
  "model/automation/validators": typeof model_automation_validators;
  "model/day/index": typeof model_day_index;
  "model/demo/constants": typeof model_demo_constants;
  "model/demo/index": typeof model_demo_index;
  "model/demo/standIns": typeof model_demo_standIns;
  "model/index": typeof model_index;
  "model/loans/calendar": typeof model_loans_calendar;
  "model/loans/index": typeof model_loans_index;
  "model/loans/record": typeof model_loans_record;
  "model/loans/views": typeof model_loans_views;
  "model/photos/eraser": typeof model_photos_eraser;
  "model/photos/index": typeof model_photos_index;
  "model/photos/ledger": typeof model_photos_ledger;
  "model/photos/service": typeof model_photos_service;
  "model/photos/types": typeof model_photos_types;
  "model/photos/validators": typeof model_photos_validators;
  "model/tools/index": typeof model_tools_index;
  "model/types": typeof model_types;
  "model/users/index": typeof model_users_index;
  photos: typeof photos;
  seed: typeof seed;
  "testing/constants": typeof testing_constants;
  "testing/types": typeof testing_types;
  tools: typeof tools;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
