import { StackedCell, dateText } from "@/components/v2/data-table/cells";
import {
  BLANK,
  selectFilter,
  type DataTableColumn,
} from "@/components/v2/data-table/types";
import { AssigneeCell, type Row } from "@/components/v2/tenders/cells";
import { DEADLINE_PRESETS } from "@/components/v2/tenders/columns";
import { Badge, Dash } from "@/components/v2/ui/field";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days until the deadline; 0 is today. null when there is no deadline. */
function daysLeft(row: Row, now: Date = new Date()): number | null {
  if (!row.deadline) return null;
  const deadline = new Date(row.deadline);
  if (Number.isNaN(deadline.getTime())) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((deadline.getTime() - today.getTime()) / DAY_MS);
}

function DeadlineCell({ row }: { row: Row }) {
  const days = daysLeft(row);
  if (days == null) return <Dash />;
  const label =
    days < 0
      ? "Passed"
      : days === 0
        ? "Today"
        : days === 1
          ? "In 1 day"
          : `In ${days} days`;
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="tabular-nums">
        {dateText(row.deadline, "d MMM yyyy")}
      </span>
      <Badge tone={days < 3 ? "bad" : days <= 7 ? "warn" : "neutral"}>
        {label}
      </Badge>
    </div>
  );
}

/**
 * The eight columns people scan every day; every other field is in the drawer.
 * Ids are the server's column names: filters and sorting run in Postgres.
 */
export function buildHomeColumns({
  associations,
  onOpen,
}: {
  associations: { id: number; name: string }[];
  onOpen: (row: Row) => void;
}): DataTableColumn<Row>[] {
  return [
    {
      id: "referenceNo",
      header: "Reference",
      width: 200,
      frozen: true,
      cell: (row) => (
        <button
          type="button"
          onClick={() => onOpen(row)}
          className="press break-all text-left font-mono text-xs tabular-nums text-accent-ink hover:underline"
        >
          {row.referenceNo || "Open tender"}
        </button>
      ),
    },
    {
      id: "organization",
      header: "Organisation",
      width: 240,
      filter: { type: "select", options: [BLANK], searchAsText: true },
      cell: (row) => (
        <StackedCell
          primary={row.organization ?? ""}
          secondary={row.departmentName}
        />
      ),
    },
    { id: "tenderBrief", header: "Item", width: 320 },
    {
      id: "totalQuantity",
      header: "Qty",
      width: 110,
      text: (row) => row.totalQuantity || row.quantity || "",
    },
    { id: "value", header: "Value", width: 130 },
    {
      id: "deadline",
      header: "Deadline",
      width: 150,
      search: false,
      filter: { type: "dateRange", presets: DEADLINE_PRESETS },
      cell: (row) => <DeadlineCell row={row} />,
    },
    { id: "aiRelevanceReason", header: "AI relevance", width: 280 },
    {
      id: "assignedTo",
      header: "Assigned to",
      width: 190,
      search: false,
      sortable: false,
      filter: selectFilter(
        ...associations.map((a) => ({ value: String(a.id), label: a.name })),
      ),
      cell: (row, { rowIndex }) => (
        <AssigneeCell row={row} rowIndex={rowIndex} />
      ),
    },
  ];
}
