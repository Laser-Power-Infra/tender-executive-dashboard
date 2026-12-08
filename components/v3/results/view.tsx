"use client";

import { useEffect, useState } from "react";
import { fetchTendersPage } from "@/actions/tender-query";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  clearParticipationFilters,
  toggleParticipationFilter,
} from "@/lib/slices/filtersSlice";
import { setScopeColumnFilter } from "@/lib/slices/tenderPageSlice";
import type { TenderQuery } from "@/lib/tender-query";
import { BLANK } from "@/components/v2/data-table/types";
import { ParticipationView } from "@/components/v2/pre-participation/view";
import { Tile } from "@/components/v3/ui/tile";

const SCOPE = "postParticipation";
/** Bid opened, as the flow band counts it. */
const OPENED = ["participatedTotal", "technicalOpen"] as const;
const NO_RANK = { select: [BLANK.value] };

/** Submitted dockets whose bid is opened and whose rank nobody has entered. */
const TO_ENTER: TenderQuery = {
  scope: SCOPE,
  groupByDocket: true,
  docketRollup: true,
  erpItemCategory: null,
  priceBasis: null,
  columnFilters: { ourRank: NO_RANK },
  participationFilters: [...OPENED],
  analyticsFilter: null,
  exclusionFilter: null,
  associationFilter: null,
  fileDateFromIso: null,
  fileDateToIso: null,
  applyDefaultDeadlineFilter: false,
  mergedGroups: [],
  sort: null,
  page: 1,
  pageSize: 1,
};

const count = (n: number | undefined) => n?.toLocaleString("en-IN");

/**
 * Results as a view over the submitted bids: the figures come from the same
 * flow counts as the band below, so the two cannot disagree.
 */
export function ResultsView() {
  const dispatch = useAppDispatch();
  const nodes = useAppSelector(
    (s) => s.tenderPage.byScope[SCOPE].participationCounts?.nodes,
  );
  // Same deadline window as the table and the band.
  const deadline = useAppSelector(
    (s) => s.tenderPage.byScope[SCOPE].columnFilters.deadline,
  );
  const filtering = useAppSelector(
    (s) =>
      s.tenderPage.byScope[SCOPE].columnFilters.ourRank?.select?.[0] ===
        BLANK.value && s.filters.participationFilters.includes("technicalOpen"),
  );
  const [toEnter, setToEnter] = useState<number>();

  useEffect(() => {
    let live = true;
    const columnFilters = deadline
      ? { ...TO_ENTER.columnFilters, deadline }
      : TO_ENTER.columnFilters;
    fetchTendersPage({ ...TO_ENTER, columnFilters }, false)
      .then((res) => live && setToEnter(res.total))
      .catch(() => {}); // The figure stays a dash; the table reports its own failures.
    return () => {
      live = false;
    };
  }, [deadline]);

  const showToEnter = () => {
    dispatch(clearParticipationFilters());
    if (!filtering)
      for (const f of OPENED) dispatch(toggleParticipationFilter(f));
    dispatch(
      setScopeColumnFilter({
        scope: SCOPE,
        column: "ourRank",
        filter: filtering ? null : NO_RANK,
      }),
    );
  };

  const l1 = nodes && nodes.weL1 + nodes.financialWeL1;
  const pending =
    nodes && nodes.contractPending + nodes.financialContractPending;
  const received =
    nodes && nodes.contractReceived + nodes.financialContractReceived;

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex h-full min-h-[56rem] flex-col">
        <section
          aria-label="Results summary"
          className="grid shrink-0 grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))] gap-4 px-4 pt-4"
        >
          <Tile
            label="Results to enter"
            tone="warn"
            value={count(toEnter) ?? "–"}
            detail="Bid opened, our rank blank"
            selected={filtering}
            onClick={showToEnter}
          />
          <Tile
            label="We are L1"
            tone="accent"
            value={count(l1) ?? "–"}
            detail="With and without reverse auction"
          />
          <Tile
            label="L1, contract pending"
            tone="warn"
            value={count(pending) ?? "–"}
            detail="No contract number yet"
          />
          <Tile
            label="L1, contract received"
            tone="neutral"
            value={count(received) ?? "–"}
            detail="Contract number entered"
          />
          <Tile
            label="Win rate"
            tone="neutral"
            detail="Won / lost rule not agreed"
          />
        </section>
        <p className="shrink-0 px-4 pt-2 text-xs text-ink-2">
          Not implemented: lost reason and price gap, award hand-over to the
          contract, result sync status per docket.
        </p>
        <div className="min-h-0 flex-1">
          <ParticipationView scope={SCOPE} />
        </div>
      </div>
    </div>
  );
}
