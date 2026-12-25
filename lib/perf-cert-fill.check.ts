/**
 * Self-check for performance-certificate fill rules. Run it with:
 *
 *   pnpm exec tsx lib/perf-cert-fill.check.ts
 */
import assert from "node:assert/strict";
import { joinDistinct, needsFill, normalizeRef, onlyBlank } from "./perf-cert-fill";

// Ref normalisation: KSEB certificate vs supply-history spelling.
assert.equal(normalizeRef("SCM.46/2024-25/2015"), "SCM462024252015");
assert.equal(normalizeRef("SCM46/2024-25/2015"), "SCM462024252015");
assert.equal(normalizeRef(" scm 46 / 2024-25 / 2015 "), "SCM462024252015");
assert.equal(normalizeRef("--/"), null);
assert.equal(normalizeRef("12"), null);
assert.equal(normalizeRef(null), null);

// Blank-only: filled values are never overwritten.
assert.deepEqual(
  onlyBlank(
    { partyName: "LARSEN & TOUBRO LIMITED", itemSchedule: null, issueDate: null, utilityOrClient: "  " },
    { partyName: "L&T", itemSchedule: "BIG ABC", issueDate: new Date("2025-07-22"), utilityOrClient: "UTILITY" },
  ),
  { itemSchedule: "BIG ABC", issueDate: new Date("2025-07-22"), utilityOrClient: "UTILITY" },
);
assert.deepEqual(onlyBlank({ itemSchedule: null }, { itemSchedule: "" }), {});
assert.deepEqual(onlyBlank({ itemSchedule: null }, { itemSchedule: undefined }), {});

// Distinct join keeps first spelling.
assert.equal(joinDistinct(["BIG ABC", "big abc", " 37 STRAND", null, ""]), "BIG ABC, 37 STRAND");
assert.equal(joinDistinct([null, " "]), undefined);

// Needs fill when any fillable field is blank.
assert.equal(
  needsFill({
    issueDate: new Date(),
    signingDate: new Date(),
    partyReferenceNo: "X",
    partyName: "Y",
    utilityOrClient: "UTILITY",
    itemSchedule: "BIG ABC",
  }),
  false,
);
assert.equal(needsFill({ issueDate: new Date(), itemSchedule: null }), true);

console.log("perf-cert-fill checks passed");
