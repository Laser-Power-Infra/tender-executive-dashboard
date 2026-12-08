import { Badge } from "@/components/v2/ui/field";
import { CARD, EmptyTable, FRAME, Tile } from "@/components/v3/ui/tile";
import { getMasterDataCounts } from "@/lib/master-data";

const NOTE = "text-xs text-ink-2";

const SECTIONS = [
  [
    "Company",
    "Incorporation, PAN, GST, MSME / Udyam, Make in India (MII) declaration, power of attorney, authorised signatories",
  ],
  [
    "Certificates & tests",
    "ISO, BIS licences by IS no., CPRI / type test reports by item and kV, RDSO and utility vendor approvals, with validity",
  ],
  [
    "Experience",
    "Supply history, performance certificates and type tests, linked to each other",
  ],
  [
    "Financials",
    "Audited balance sheets, turnover and net worth by year, IT returns, CA and solvency certificates",
  ],
  [
    "Technical",
    "GTP library, drawings, QAP, catalogues, plant and capacity details",
  ],
  [
    "Templates & rates",
    "Covering letter, declarations, letterhead; standard commercial terms; RM circulars, freight rates",
  ],
];

const CHAIN = [
  [
    "Purchase order",
    "PO no. and utility",
    "Item, kV, qty, value, date",
    "purchaseOrders",
  ],
  [
    "Supply history",
    "Invoices and dispatches",
    "From the ERP sale bills",
    "supplies",
  ],
  [
    "Performance certificate",
    "Issued by the utility",
    "Linked to the same PO",
    "certificates",
  ],
  [
    "Type test",
    "CPRI / lab report",
    "Same item and kV, valid on the supply date",
    "typeTests",
  ],
] as const;

const n = (value: number) => value.toLocaleString("en-IN");

/** The document library as designed. Supply history and performance certificates have their own views; the rest is not built. */
export async function MasterDataOverview() {
  // Signed out, or the database is away: the figures stay dashes.
  const c = await getMasterDataCounts().catch(() => null);
  const dash = "–";
  return (
    <div className="h-full overflow-y-auto">
      <div className={FRAME}>
        <div>
          <h1 className="type-display">Master data</h1>
          <p className="max-w-3xl text-ink-2">
            One place for every document and figure a tender asks for. Prepare
            picks the latest valid copy from here; nobody searches Drive or
            mail.
          </p>
        </div>

        <section
          aria-label="Summary"
          className="grid grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))] gap-4"
        >
          <Tile
            label="Expired"
            tone="bad"
            value={c ? n(c.expired) : dash}
            detail="Type tests only; other documents are not stored yet"
          />
          <Tile
            label="Expiring in 60 days"
            tone="warn"
            value={c ? n(c.expiring) : dash}
            detail="Type tests only; reminders not implemented"
          />
          <Tile
            label="Performance certificates read"
            tone="accent"
            value={c ? n(c.certificatesRead) : dash}
            detail={
              c
                ? `of ${n(c.certificates)}: PO no. and issue date read`
                : "PO no. and issue date read"
            }
          />
          <Tile
            label="Gaps found in bids"
            tone="neutral"
            detail="Asked for by QR assessment, not here yet"
          />
        </section>

        <section
          aria-label="Sections"
          className="grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4"
        >
          {SECTIONS.map(([name, holds]) => (
            <div key={name} className={`${CARD} p-4`}>
              <div className="type-title">{name}</div>
              <div className="mt-1 text-xs text-ink-2">{holds}</div>
              {name === "Experience" ? (
                <div className="mt-2 text-xs text-ink-2">
                  Supply history and Performance certificates open from the
                  switch above.
                </div>
              ) : name === "Certificates & tests" ? (
                <div className="mt-2 text-xs text-ink-2">
                  {c ? `${n(c.typeTests)} type tests on record.` : null} ISO,
                  BIS and approvals: not implemented.
                </div>
              ) : (
                <Badge className="mt-2">Not implemented</Badge>
              )}
            </div>
          ))}
        </section>

        <section aria-labelledby="chain-title" className={`${CARD} p-5`}>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="chain-title" className="type-title flex-1">
              Experience is one linked chain
            </h2>
            {!c && <Badge>Sign in to load the figures</Badge>}
          </div>
          <p className="mt-1 text-ink-2">
            Every supply in Supply History links to its PO, its performance
            certificate and the type test that covered that item. Open any one,
            see the other three.
          </p>
          <div className="mt-3 flex flex-wrap items-stretch gap-2.5">
            {CHAIN.map(([name, what, detail, key], i) => (
              <div key={name} className="contents">
                {i > 0 && (
                  <div className="self-center text-ink-3" aria-hidden>
                    →
                  </div>
                )}
                <div className="hairline flex-[1_1_12.5rem] rounded-sm p-3">
                  <div className="font-semibold">{name}</div>
                  <div className="type-title tabular-nums">
                    {c ? n(c[key]) : dash}
                  </div>
                  <div>{what}</div>
                  <div className={NOTE}>{detail}</div>
                </div>
              </div>
            ))}
          </div>
          <p className={`mt-3 ${NOTE}`}>
            Flags: {c ? n(c.suppliesWithoutCertificate) : dash} supply rows with
            no performance certificate · {c ? n(c.certificatesUnlinked) : dash}{" "}
            certificates with no matching PO in supply history ·{" "}
            {c ? n(c.itemsUntested) : dash}
            {c ? ` of ${n(c.itemsSupplied)}` : ""} supplied items with no type
            test on record.
          </p>
          <p className={NOTE}>
            Linked by PO number (supply to certificate) and item code (supply to
            type test). Not implemented: docket link through the ERP contract
            dump, type test validity on the supply date, opening one record to
            see the other three.
          </p>
        </section>

        <section
          aria-labelledby="documents-title"
          className={`${CARD} flex flex-col gap-3 p-5`}
        >
          <h2 id="documents-title" className="type-title">
            Documents
          </h2>
          <EmptyTable
            columns={[
              "Document",
              "Section",
              "Covers",
              "Valid till",
              "Status",
              "Owner",
              "Linked to",
              "Used in bids",
            ]}
            note="There is no document store behind this table yet."
          />
          <p className={NOTE}>
            Every upload will be read by AI for validity date and coverage
            before it is saved.
          </p>
        </section>
      </div>
    </div>
  );
}
