import type { ReactNode } from "react";
import { Badge, Dash } from "@/components/v2/ui/field";

/** Scrolling frame of a v3 page built from cards, not from one table. */
export const FRAME = "flex flex-col gap-6 px-8 py-6";

/** Surface of every v3 card. */
export const CARD = "card rounded-sm bg-surface";
const TILE = `${CARD} flex flex-col items-start border-t-4 p-4 text-left`;
const TILE_ACTIVE = `press ease-move ${TILE} not-disabled:hover:bg-hover`;
export const TONE = {
  bad: "border-t-bad",
  accent: "border-t-accent",
  warn: "border-t-warn",
  neutral: "border-t-line-strong",
};

/** One headline card of the summary row. `value` undefined means nothing produces the figure yet. */
export function Tile({
  label,
  value,
  detail,
  tone,
  selected,
  onClick,
}: {
  label: string;
  value?: ReactNode;
  detail?: ReactNode;
  tone: keyof typeof TONE;
  selected?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className="text-xs text-ink-2">{label}</span>
      <span className="type-display my-1 tabular-nums">
        {value === undefined ? <Dash /> : value}
      </span>
      {value === undefined && <Badge>Not implemented</Badge>}
      {detail != null && (
        <span className="mt-1 text-xs text-ink-2">{detail}</span>
      )}
    </>
  );
  if (!onClick) return <div className={`${TILE} ${TONE[tone]}`}>{content}</div>;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${TILE_ACTIVE} ${TONE[tone]} ${selected ? "bg-accent-soft" : ""}`}
    >
      {content}
    </button>
  );
}

/** A titled card: one head of a page, with its state at the right of the title. */
export function Panel({
  title,
  status,
  tone,
  className = "",
  children,
}: {
  title: string;
  /** Omitted when nothing computes this head yet. */
  status?: ReactNode;
  tone?: keyof typeof TONE;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`${CARD} flex flex-col gap-2.5 p-5 ${tone ? `border-t-4 ${TONE[tone]}` : ""} ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="type-title flex-1">{title}</h2>
        {status ?? <Badge>Not implemented</Badge>}
      </div>
      {children}
    </section>
  );
}

/** Column heads of a table whose rows nothing fills yet. */
export function EmptyTable({
  columns,
  note,
}: {
  columns: string[];
  note: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c}
                className="whitespace-nowrap border-b px-3 py-2 text-xs font-semibold text-ink-2"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              colSpan={columns.length}
              className="px-3 py-6 text-center text-ink-2"
            >
              <Badge>Not implemented</Badge>
              <span className="ml-2">{note}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
