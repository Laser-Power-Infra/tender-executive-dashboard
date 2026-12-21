import { NextResponse } from "next/server";
import { sheets as googleSheets } from "@googleapis/sheets";
import { auth } from "@/auth";
import { getGoogleClients } from "@/lib/gdrive";

export const runtime = "nodejs";

// Sheet "Mail Documents – Mapping Guideline": mail attachments already saved on Drive, one tab per owner.
// Read live on every load: nothing is copied, the files stay on Drive.
const SHEET_ID = "1589ghckqGydZe-yiPstvdaPGWGr-cCu9xIyusa0Y8N8";
const TAB = "→ Asmita Mallick";
// Row 1 is a title, row 2 the headers: Mail date, Company, Type, Status, File name, Client, Mail subject,
// Docket no., PO no., App, Drive link, Duplicate check, Mail link.
const FIELDS = ["mailDate", "company", "type", "status", "fileName", "client", "subject", "docketNo", "poNo", "app", "driveLink", "duplicateCheck", "mailLink"] as const;

/** The sheet holds the mail date as a serial day number (46375.42608) in India time: 25569 = 1-Jan-1970, 19800000 ms = 5:30. Anything else is kept as typed. */
const mailDate = (v: string): string => {
  const n = Number(v);
  return n > 20000 && n < 80000 ? new Date(Math.round((n - 25569) * 86400000) - 19800000).toISOString() : v;
};
if (mailDate("46375.5") !== "2026-12-19T06:30:00.000Z" || mailDate("19-Dec-2026") !== "19-Dec-2026") throw new Error("mailDate self-check failed");

export async function GET() {
  // proxy.ts lets every GET under /api through: this list has client names and mail links, so it asks for a session itself.
  if (!(await auth())?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const sheets = googleSheets({ version: "v4", auth: getGoogleClients().oauth2Client });
    const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `'${TAB}'!A3:M` });
    const rows = (res.data.values ?? [])
      .filter((r) => r[4])
      .map((r, i) => ({ id: i + 3, ...Object.fromEntries(FIELDS.map((f, c) => [f, f === "mailDate" ? mailDate(String(r[c] ?? "")) : String(r[c] ?? "")])) }));
    return NextResponse.json({ rows });
  } catch (err) {
    console.error("[Mail documents]", err);
    return NextResponse.json({ error: "The Mail Documents sheet could not be read." }, { status: 502 });
  }
}
