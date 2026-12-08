/**
 * Self-check for the EMD list fetch. Run it with:
 *
 *   pnpm exec tsx lib/slices/emdSlice.check.ts
 */
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import emd, { fetchEmdMerged } from "./emdSlice";

const rows = [{ id: "1" }];
globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
  await new Promise((resolve) => setTimeout(resolve, 10));
  init?.signal?.throwIfAborted();
  return new Response(JSON.stringify({ success: true, data: rows }));
}) as typeof fetch;

async function main() {
  const store = configureStore({ reducer: { emd } });

  // React strict mode: mount, unmount (abort), mount again in the same tick.
  const first = store.dispatch(fetchEmdMerged());
  first.abort();
  const second = store.dispatch(fetchEmdMerged());
  await Promise.all([first, second]);

  const state = store.getState().emd;
  assert.equal(state.error, null, "an abort is not an error");
  assert.equal(state.loading, false);
  assert.deepEqual(state.data, rows, "the second mount still loads the list");
  console.log("emdSlice.check: ok");
}

main();
