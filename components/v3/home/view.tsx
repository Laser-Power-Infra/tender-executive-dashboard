"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelTopClose,
  PanelTopOpen,
} from "lucide-react";
import { fetchTendersPage } from "@/actions/tender-query";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchEmdMerged } from "@/lib/slices/emdSlice";
import { resetSelectedDateRange } from "@/lib/slices/filesSlice";
import { setAnalyticsFilter } from "@/lib/slices/filtersSlice";
// Type-only: a value import from lib/tender-query drags Prisma into the client bundle.
import type { TenderQuery } from "@/lib/tender-query";
import { DataTable } from "@/components/v2/data-table/data-table";
import type { FilterChip } from "@/components/v2/data-table/types";
import { parseAmount } from "@/components/v2/emd/columns";
import type { Row } from "@/components/v2/tenders/cells";
import { ANALYTICS } from "@/components/v2/tenders/tenders-view";
import {
  TenderCellContext,
  useTenders,
} from "@/components/v2/tenders/use-tenders";
import { Button } from "@/components/v2/ui/button";
import { Badge, Dash } from "@/components/v2/ui/field";
import { Pill, Skeleton } from "@/components/v2/ui/page";
import { Sheet } from "@/components/v2/ui/sheet";
import { CARD, Tile } from "@/components/v3/ui/tile";
import { buildHomeColumns } from "./columns";
import { TenderDrawer } from "./drawer";

/** The Pre Participation page's own list: APM yes, participation undecided, deadline ahead. */
const UNDECIDED: TenderQuery = {
  scope: "home",
  groupByDocket: true,
  docketRollup: true,
  erpItemCategory: null,
  priceBasis: null,
  columnFilters: {},
  participationFilters: [],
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

const getRowId = (row: Row) => `${row.type}-${row.id}`;
const count = (n: number) => n.toLocaleString("en-IN");
const rupees = (n: number) =>
  `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const NEED_BG = {
  bad: "bg-bad-soft",
  warn: "bg-warn-soft",
  neutral: "bg-rail",
};
const NEED_ACTION =
  "press ease-move edge flex h-8 shrink-0 items-center rounded-sm bg-surface px-3 font-medium text-accent-ink not-disabled:hover:bg-hover";

/** One row of "Needs you today": what waits, and the one action on it. */
function Need({
  title,
  detail,
  tone,
  action,
}: {
  title: ReactNode;
  detail: string;
  tone: keyof typeof NEED_BG;
  /** Omitted when nothing behind this row is built. */
  action?: ReactNode;
}) {
  return (
    <li className={`flex items-center gap-3 rounded-sm p-3 ${NEED_BG[tone]}`}>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-xs text-ink-2">{detail}</span>
      </span>
      {action ?? <Badge>Not implemented</Badge>}
    </li>
  );
}

// A definite height, so the table card can fill what the retracted cards give back.
const FRAME = "flex h-full min-h-[40rem] flex-col px-8 py-6";
// Layout changes settle without overshoot; nothing was thrown.
const RETRACT = { type: "spring", bounce: 0, duration: 0.4 } as const;
// Room for the cards' ring inside the clip that hides them while they retract.
// A retracted group stays on its side as a slim bar that says what it holds.
const BAR = `press ease-move ${CARD} flex items-center gap-2 text-xs text-ink-2 hover:bg-hover hover:text-ink`;
const CLIP = "-m-1 shrink-0 overflow-hidden p-1";
const SUMMARY = "grid grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))] gap-4";
const NEEDS = `${CARD} p-5`;
// The table keeps its columns' own widths as a floor and stretches over any room left.
// Its last resize grip hangs 4px past the edge, which a table that exactly fits would scroll by.
const TENDERS = `${CARD} flex h-full min-w-0 flex-[999_1_40rem] flex-col gap-3 p-5 [&_table]:min-w-full [&_th:last-child_.cursor-col-resize]:right-0`;

function Loading() {
  return (
    <div
      className="h-full overflow-y-auto"
      aria-busy
      aria-label="Loading tenders"
    >
      <div className={FRAME}>
        <div className={`${SUMMARY} pb-6`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="flex min-h-0 flex-1 flex-wrap gap-6">
          <Skeleton className="h-80 w-[23.75rem]" />
          <Skeleton className="h-full flex-[999_1_40rem]" />
        </div>
      </div>
    </div>
  );
}

function Home() {
  const dispatch = useAppDispatch();
  const t = useTenders();
  const analyticsFilter = useAppSelector((s) => s.filters.analyticsFilter);
  const emd = useAppSelector((s) => s.emd);
  const [undecided, setUndecided] = useState<number | null>(null);
  const [opened, setOpened] = useState<Row | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showNeeds, setShowNeeds] = useState(false);
  const retract = useReducedMotion() ? { duration: 0 } : RETRACT;

  useEffect(() => {
    let live = true;
    fetchTendersPage(UNDECIDED, false)
      .then((res) => live && setUndecided(res.total))
      .catch(() => {}); // The figure stays a dash; the table reports its own failures.
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const promise = dispatch(fetchEmdMerged());
    return () => promise.abort();
  }, [dispatch]);

  const { associations, setAssociationFilter } = t;

  const columns = useMemo(
    () =>
      buildHomeColumns({
        associations,
        onOpen: (row) => {
          setOpened(row);
          setSheetOpen(true);
        },
      }),
    [associations],
  );

  const refunds = useMemo(() => {
    const pending = emd.data.filter(
      (row) => row.statusRefundedPending?.trim().toUpperCase() === "PENDING",
    );
    return {
      count: pending.length,
      total: pending.reduce((sum, r) => sum + parseAmount(r.emdAmt), 0),
    };
  }, [emd.data]);

  const extraChips = useMemo<FilterChip[]>(() => {
    const analytics = ANALYTICS.find((a) => a.key === analyticsFilter);
    return analytics
      ? [
          {
            key: "analytics",
            label: `${analytics.label}: ${analytics.detail.toLowerCase()}`,
            onRemove: () => dispatch(setAnalyticsFilter(null)),
          },
        ]
      : [];
  }, [analyticsFilter, dispatch]);

  const toggleAnalytics = (key: (typeof ANALYTICS)[number]["key"]) => {
    dispatch(setAnalyticsFilter(analyticsFilter === key ? null : key));
    // These counts span every upload and every assignee.
    dispatch(resetSelectedDateRange());
    setAssociationFilter(null);
  };

  const assignedNames = (row: Row) =>
    (row.assignedTo ?? "")
      .split(",")
      .map(
        (id) =>
          associations.find((a) => a.id === parseInt(id.trim(), 10))?.name,
      )
      .filter(Boolean)
      .join(", ");

  if (t.initializing) return <Loading />;

  const unassigned = t.summary?.aiYesUnallocated;
  const relevant = t.summary?.aiYes;
  const soonest = t.sort?.column === "deadline" && t.sort.direction === "asc";

  return (
    <div className="h-full overflow-y-auto">
      <div className={FRAME}>
        <AnimatePresence initial={false}>
          {showSummary && (
            <motion.div
              key="summary"
              className={CLIP}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={retract}
            >
              <div className="flex flex-col gap-2 pb-6">
                <div className="flex items-center">
                  <h2 className="type-label flex-1 text-ink-2">Summary</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<PanelTopClose className="size-3.5" />}
                    onClick={() => setShowSummary(false)}
                  >
                    Hide
                  </Button>
                </div>
                <section
                  id="home-summary"
                  aria-label="Summary"
                  className={SUMMARY}
                >
                  <Tile
                    label="Relevant, not assigned"
                    tone="bad"
                    value={unassigned == null ? <Dash /> : count(unassigned)}
                    detail={
                      <span className="font-semibold text-bad">
                        Assign today
                      </span>
                    }
                    selected={analyticsFilter === "aiYesUnallocated"}
                    onClick={() => toggleAnalytics("aiYesUnallocated")}
                  />
                  <Tile
                    label="Relevant, assigned"
                    tone="accent"
                    value={
                      relevant == null || unassigned == null ? (
                        <Dash />
                      ) : (
                        count(relevant - unassigned)
                      )
                    }
                    detail={
                      relevant == null
                        ? null
                        : `of ${count(relevant)} AI-relevant`
                    }
                  />
                  <Tile label="Deadlines in 7 days" tone="warn" />
                  <Tile
                    label="EMD refunds due"
                    tone="neutral"
                    value={
                      emd.lastFetched == null ? <Dash /> : rupees(refunds.total)
                    }
                    detail={
                      emd.lastFetched == null
                        ? null
                        : `${count(refunds.count)} EMDs pending`
                    }
                  />
                  <Tile label="Win rate this year" tone="neutral" />
                </section>
              </div>
            </motion.div>
          )}
          {!showSummary && (
            <motion.div
              key="summary-bar"
              className={CLIP}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={retract}
            >
              <div className="pb-3">
                <button
                  type="button"
                  aria-label="Expand summary cards"
                  title="Expand summary cards"
                  onClick={() => setShowSummary(true)}
                  className={`${BAR} h-9 w-full px-3`}
                >
                  <PanelTopOpen className="size-4 shrink-0" aria-hidden />
                  <span className="truncate tabular-nums">
                    <b className="font-semibold text-ink">
                      {unassigned == null ? "–" : count(unassigned)}
                    </b>{" "}
                    relevant not assigned
                    {" · "}
                    <b className="font-semibold text-ink">
                      {relevant == null || unassigned == null
                        ? "–"
                        : count(relevant - unassigned)}
                    </b>{" "}
                    assigned
                    {emd.lastFetched != null && (
                      <>
                        {" · "}
                        <b className="font-semibold text-ink">
                          {rupees(refunds.total)}
                        </b>{" "}
                        EMD refunds due
                      </>
                    )}
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex min-h-0 flex-1 flex-wrap gap-y-6">
          <AnimatePresence initial={false}>
            {showNeeds && (
              <motion.div
                key="needs"
                className={`${CLIP} self-start`}
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={retract}
              >
                {/* Fixed width, so the text does not reflow while the card slides. */}
                <div className="w-[25.25rem] max-w-[calc(100vw-4rem)] pr-6">
                  <section
                    id="home-needs"
                    aria-labelledby="needs-title"
                    className={NEEDS}
                  >
                    <div className="mb-3.5 flex items-center">
                      <h2 id="needs-title" className="type-title flex-1">
                        Needs you today
                      </h2>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<PanelLeftClose className="size-3.5" />}
                        onClick={() => setShowNeeds(false)}
                      >
                        Hide
                      </Button>
                    </div>
                    <ul className="flex flex-col gap-3">
                      <Need
                        tone="bad"
                        title={`${unassigned == null ? "" : `${count(unassigned)} `}relevant tenders with no owner`}
                        detail="Open tenders AI marked relevant"
                        action={
                          <button
                            type="button"
                            aria-pressed={
                              analyticsFilter === "aiYesUnallocated"
                            }
                            onClick={() => toggleAnalytics("aiYesUnallocated")}
                            className={NEED_ACTION}
                          >
                            Show
                          </button>
                        }
                      />
                      <Need
                        tone="warn"
                        title="Bid / no-bid decisions waiting"
                        detail={`APM yes, participation not decided${undecided == null ? "" : ` · ${count(undecided)}`}`}
                        action={
                          <Link href="/v3/decide" className={NEED_ACTION}>
                            Decide
                          </Link>
                        }
                      />
                      <Need
                        tone="warn"
                        title="Documents missing for bids due this week"
                        detail="Performance certificate, type test, BIS"
                      />
                      <Need
                        tone="neutral"
                        title="Results to enter (L1, our rank)"
                        detail="Bids opened in the last 7 days"
                      />
                    </ul>
                  </section>
                </div>
              </motion.div>
            )}
            {!showNeeds && (
              <motion.div
                key="needs-rail"
                className={`${CLIP} flex`}
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={retract}
              >
                <div className="flex pr-3">
                  <button
                    type="button"
                    aria-label="Expand Needs you today"
                    title="Expand Needs you today"
                    onClick={() => setShowNeeds(true)}
                    className={`${BAR} w-9 flex-col py-3`}
                  >
                    <PanelLeftOpen className="size-4 shrink-0" aria-hidden />
                    <span className="rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">
                      Needs you today
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <section aria-labelledby="tenders-title" className={TENDERS}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 id="tenders-title" className="type-title">
                Relevant tenders
              </h2>
              <span
                className="text-xs tabular-nums text-ink-2"
                aria-live="polite"
              >
                {count(t.total)} matching · the rest of each tender opens from
                its reference
              </span>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <Pill
                  selected={analyticsFilter === "aiYesUnallocated"}
                  onClick={() => toggleAnalytics("aiYesUnallocated")}
                >
                  Not assigned
                </Pill>
                <Pill
                  selected={soonest}
                  onClick={() =>
                    t.onSortChange({
                      column: "deadline",
                      direction: soonest ? "desc" : "asc",
                    })
                  }
                >
                  Deadline: soonest
                </Pill>
                <Badge title="Not implemented">
                  MSE / MII preference: not implemented
                </Badge>
              </div>
            </div>

            <TenderCellContext value={t.cellContext}>
              <DataTable<Row>
                noun="tenders"
                columns={columns}
                rows={t.rows}
                getRowId={getRowId}
                total={t.total}
                page={t.page}
                pageSize={t.pageSize}
                onPageChange={t.onPageChange}
                onPageSizeChange={t.onPageSizeChange}
                sort={t.sort}
                onSortChange={t.onSortChange}
                filters={t.columnFilters}
                onFilterChange={t.onFilterChange}
                onResetFilters={t.onResetFilters}
                getFilterOptions={t.getFilterOptions}
                onFilterOpen={t.onFilterOpen}
                columnVisibility={t.columnVisibility}
                onColumnVisibilityChange={t.onColumnVisibilityChange}
                loading={t.loading}
                error={t.error}
                onRetry={t.reload}
                extraChips={extraChips}
              />
            </TenderCellContext>
          </section>
        </div>
      </div>

      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title={opened?.referenceNo || "Tender"}
      >
        {opened && (
          <TenderDrawer row={opened} assignedTo={assignedNames(opened)} />
        )}
      </Sheet>
    </div>
  );
}

/**
 * The Find stage: the Tenders page's own server-side table (same slices, same
 * thunks), opened on what AI marked relevant and cut to the columns scanned daily.
 */
export function HomeView() {
  const dispatch = useAppDispatch();
  const [armed, setArmed] = useState(false);

  // Before the table mounts, so its first fetch is already the relevant list.
  useEffect(() => {
    dispatch(setAnalyticsFilter("aiYes"));
    setArmed(true);
    // The other stages read the same filter; it must not follow the user there.
    return () => {
      dispatch(setAnalyticsFilter(null));
    };
  }, [dispatch]);

  return armed ? <Home /> : <Loading />;
}
