import { Button } from "@/components/v2/ui/button";
import { Badge, Dash } from "@/components/v2/ui/field";
import { CARD, EmptyTable, FRAME, Panel } from "@/components/v3/ui/tile";

const LIST = "list-disc space-y-1 pl-5";
const NOTE = "text-xs text-ink-2";
const WIDE = "col-span-full";

// What each head will hold. No tender is read yet, so no head carries a state or a figure.
const QR_CLAUSES = [
  "Turnover, last 3 years → audited financials",
  "Net worth positive → balance sheet",
  "Past supply of similar cable → POs and performance certificates",
  "BIS licence valid",
  "Manufacturing capacity",
  "Purchase preference: MSE / MII / Startup → EMD exemption and price preference",
  "Type test within the years asked → type test report",
];

const COMMERCIAL_TERMS = [
  "Price basis and GST",
  "Inspection",
  "Warranty",
  "Price variation clause",
  "Payment terms",
  "LD rate and cap",
  "Delivery period",
  "PBG % and validity",
  "Bid validity and contract period",
  "Mediation and arbitration",
];

const COSTING_FEED = [
  [
    "Firm or variable price",
    "Costing",
    "Firm: today's circular RM rates; variable: base-date rates",
  ],
  [
    "PV clause, formula and base date",
    "PV calculation",
    'Set up on award in "PV PROV open contracts"; PV worked out on each bill from the circulars',
  ],
  ["Payment terms (days)", "Costing", "Interest at 1% per 30 days of credit"],
  [
    "Delivery points and number of consignees",
    "Costing",
    "Freight per location from the freight-rate history",
  ],
  [
    "Delivery period, LD, PBG",
    "Costing and contract",
    "Risk and bank charges added; LD and PBG dates tracked after award",
  ],
];

const PEOPLE = [
  "Send a missing type test (owner)",
  "Check GTP and deviations (technical team)",
  "Check the costing draft",
  "Decide on differing commercial terms",
  "Approve the price",
  "Sign off and upload (authorised person)",
];

function Figure({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="flex-[1_1_13.75rem] rounded-sm bg-sunken p-3">
      <div className={NOTE}>{label}</div>
      <div className="type-stat">
        <Dash />
      </div>
      <div className={NOTE}>{detail}</div>
    </div>
  );
}

/** The preparation of one bid, head by head. The layout is final; nothing behind it is built. */
export function BidPackView() {
  return (
    <div className="h-full overflow-y-auto">
      <div className={FRAME}>
        <section className={`${CARD} flex flex-wrap items-center gap-6 p-5`}>
          <div className="min-w-0 flex-[1_1_26rem]">
            <div className={NOTE}>Bid decided · now preparing</div>
            <h1 className="type-display">No tender open</h1>
            <p className="text-ink-2">
              Opening a tender&apos;s bid pack is not implemented. The heads
              below show what the pack will hold.
            </p>
          </div>
          <div className="flex flex-[0_1_20rem] flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Heads ready</span>
              <Badge>Not implemented</Badge>
            </div>
            <div
              className="h-3 rounded-sm bg-rail"
              role="img"
              aria-label="Progress not available"
            />
            <div className={NOTE}>
              Green = ready by itself · amber = waiting for a person
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-start gap-6">
          <div className="grid min-w-0 flex-[999_1_47.5rem] grid-cols-[repeat(auto-fit,minmax(21.25rem,1fr))] gap-4">
            <Panel title="1. Common documents" tone="neutral">
              <p className={NOTE}>
                Picked from Master data, latest valid copy, named as the portal
                needs.
              </p>
              <ul className={LIST}>
                <li>Incorporation, PAN, GST, MSME / Udyam</li>
                <li>ISO certificates, BIS licence</li>
                <li>Power of attorney, authorised signatory</li>
                <li>Audited financials, IT returns</li>
                <li>
                  Covering letter, declarations, undertakings on company
                  letterhead
                </li>
              </ul>
              <p className={NOTE}>
                Alert if any copy expires before the bid validity.
              </p>
            </Panel>

            <Panel title="2. QR assessment" tone="neutral">
              <p className={NOTE}>
                AI reads each qualifying clause and matches it with proof from
                Master data, marking it met, noted or a gap.
              </p>
              <ul className={LIST}>
                {QR_CLAUSES.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p className={NOTE}>
                Each clause shows the tender page it came from.
              </p>
            </Panel>

            <Panel title="3. Technical requirements" tone="neutral">
              <ul className={LIST}>
                <li>Spec read clause by clause; BOQ mapped to ERP items</li>
                <li>GTP filled from the Laser GTP tool</li>
                <li>Deviation sheet (nil or listed)</li>
                <li>Drawings, QAP, inspection and test plan</li>
                <li>Type test reports and sample test certificates</li>
              </ul>
              <p className={NOTE}>
                Technical team checks GTP and deviations before they go in.
              </p>
            </Panel>

            <Panel title="4. Financial requirements" tone="neutral">
              <ul className={LIST}>
                <li>
                  Costing draft built from the commercial terms (head 5): RM
                  rates, drum, freight, interest
                </li>
                <li>
                  Margin against the floor; AI price assessment (4a) from past
                  tenders of the same utility
                </li>
                <li>
                  Price schedule / BOQ in the tender&apos;s format, by type of
                  bid, with price breakup where asked
                </li>
                <li>
                  EMD / bid security and document fees: request to accounts with
                  mode, bank and validity
                </li>
              </ul>
              <Button
                variant="primary"
                disabled
                title="Not implemented"
                className="self-start"
              >
                Approve price
              </Button>
            </Panel>

            <Panel
              title="4a. AI price assessment"
              tone="accent"
              className={WIDE}
            >
              <p className={NOTE}>
                AI finds our last quotes for similar tenders of the same utility
                (same item type, kV, size), with the L1 and result of each, and
                adjusts them to today&apos;s RM rates from the circulars.
              </p>
              <EmptyTable
                columns={[
                  "Earlier tender",
                  "Date",
                  "Item",
                  "Our rate",
                  "L1 rate",
                  "Our rank",
                  "Result",
                  "At today's RM",
                ]}
                note="Earlier quotes of the same utility are not matched yet."
              />
              <div className="flex flex-wrap gap-4">
                <Figure
                  label="Suggested price band"
                  detail="Between last L1 (today's RM) and our floor"
                />
                <Figure
                  label="Today's costing draft"
                  detail="Margin over cost"
                />
                <div className="flex-[2_1_20rem] rounded-sm bg-warn-soft p-3">
                  <strong>AI view:</strong> how we fared on price in similar
                  tenders of this utility, and where to quote. You decide the
                  final price. <Badge>Not implemented</Badge>
                </div>
              </div>
              <p className={NOTE}>
                Source: Results (L1, our rank), Enquiry to Quotation and costing
                history, RM circulars. Same check feeds the bid / no-bid score.
              </p>
            </Panel>

            <Panel
              title="5. Commercial requirements"
              tone="neutral"
              className={WIDE}
            >
              <p className={NOTE}>
                AI lists each commercial term of the tender beside our standard
                term from Master data; anything that differs is flagged for a
                decision.
              </p>
              <ul className="grid grid-cols-[repeat(auto-fit,minmax(13.75rem,1fr))] gap-x-4 gap-y-1">
                {COMMERCIAL_TERMS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className="mt-1 border-t pt-3">
                <div className="mb-1 font-semibold">
                  Feeds our costing and PV calculation directly
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr>
                        {["Tender term", "Goes into", "Effect"].map((h) => (
                          <th
                            key={h}
                            className="whitespace-nowrap border-b px-3 py-2 text-xs font-semibold text-ink-2"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {COSTING_FEED.map((row) => (
                        <tr key={row[0]}>
                          {row.map((cell) => (
                            <td
                              key={cell}
                              className="border-b px-3 py-2 align-top"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className={NOTE}>
                Accepted terms go into the commercial compliance sheet,
                deviations into the deviation sheet. The same terms carry into
                the contract, so costing, PV and billing all read one record.
              </p>
            </Panel>

            <Panel title="6. Final check and submit" className={WIDE}>
              <p className="text-ink-2">
                Every clause ticked against the pack; files sized and named for
                the portal; your sign-off; upload by the authorised person with
                login and DSC; bid receipt saved; opening and reverse auction
                dates on the calendar.
              </p>
            </Panel>
          </div>

          <aside className="flex min-w-0 flex-[1_1_20rem] flex-col gap-4">
            <section className={`${CARD} p-5`}>
              <h2 className="type-title mb-2.5">Only these need a person</h2>
              <ol className="list-decimal space-y-1.5 pl-5">
                {PEOPLE.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            </section>
            <section className="rounded-sm bg-warn-soft p-4">
              <p>
                <strong>Rules built in:</strong> nothing goes to the buyer
                without your sign-off; portal password and DSC stay with the
                authorised person; every figure taken from the tender shows its
                page number; documents come only from Master data.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
