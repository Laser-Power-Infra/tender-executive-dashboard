"use client";

import { useCallback, useEffect, useState } from "react";
import { dateText } from "@/components/v2/data-table/cells";
import { ClientTablePage } from "@/components/v2/data-table/client-table-page";
import { selectFilter, type DataTableColumn } from "@/components/v2/data-table/types";
import { describeError } from "@/components/v2/ui/errors";

type Row = {
  id: number;
  mailDate: string;
  company: string;
  type: string;
  status: string;
  fileName: string;
  client: string;
  subject: string;
  docketNo: string;
  poNo: string;
  app: string;
  driveLink: string;
  duplicateCheck: string;
  mailLink: string;
};

const LINK = "text-accent-ink underline-offset-2 hover:underline";

const text = (id: keyof Row, header: string, width: number): DataTableColumn<Row> => ({ id, header, width });
const choice = (id: keyof Row, header: string, width: number): DataTableColumn<Row> => ({ id, header, width, filter: selectFilter() });
const link = (id: "driveLink" | "mailLink", header: string, label: string): DataTableColumn<Row> => ({
  id,
  header,
  width: 110,
  search: false,
  sortable: false,
  cell: (row) =>
    /^https?:\/\//.test(row[id]) ? (
      <a href={row[id]} target="_blank" rel="noopener noreferrer" className={LINK}>
        {label}
      </a>
    ) : null,
});

const columns: DataTableColumn<Row>[] = [
  { id: "mailDate", header: "Mail date", width: 130, search: false, filter: { type: "dateRange" }, text: (row) => dateText(row.mailDate) || row.mailDate },
  choice("company", "Company", 110),
  choice("type", "Type", 150),
  choice("status", "Status", 120),
  text("fileName", "File name", 320),
  link("driveLink", "File", "Open file"),
  link("mailLink", "Mail", "Open mail"),
  text("client", "Client", 200),
  text("subject", "Mail subject", 380),
  text("docketNo", "Docket no.", 130),
  text("poNo", "PO no.", 160),
  choice("app", "App", 260),
];

const getRowId = (row: Row) => String(row.id);

export function MailDocumentsView() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/mail-documents")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        setRows(((await res.json()) as { rows: Row[] }).rows);
        setError(null);
      })
      .catch(async (err) => setError(await describeError(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  return <ClientTablePage title="Mail documents" noun="files" rows={rows} columns={columns} getRowId={getRowId} loading={loading} error={error} onRetry={load} />;
}
