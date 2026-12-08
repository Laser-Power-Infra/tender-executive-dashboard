# Tender Executive v3 – what is still missing, and why

Date: 7 Dec 2026
Scope: the new v3 screens (Find, Decide, Prepare, Submitted, Results, Master data, Settings). Laser cable / conductor tenders only.
Read with: `DASHBOARD_V3_NOT_IMPLEMENTED_LOGIC.md` (the rules) and `TECH_SPEC_v3_data_sources_and_mapping.md` (the data sources).

## 1. Summary

The v3 screens are built and every screen that has data behind it shows real figures. What remains falls into three groups:

| Group | What it means | Items |
|---|---|---|
| A. Waiting for a decision | The rule is only proposed. Building it now means building on a guess. | Bid / no-bid score, win rate, won / lost status, document expiry reminders |
| B. Waiting for data | The information is not in the dashboard's database. It sits in Google sheets, Drive folders, the ERP or with Accounts. | Document library, financials, standard commercial terms, docket link for supply history, AI price assessment, most of the bid pack |
| C. Build work only | Data and rule both exist. It only needs development time. | Global search, lost reason and price gap, award hand-over, result sync status, type test validity check |

Nothing on screen is a made-up number. Where a figure cannot be produced yet, the screen says "Not implemented".

The single biggest blocker is group B: **there is no document store in the app**. The bid pack (6 heads), the Master data sections, the QR assessment and the "gaps found" figure all depend on it.

## 2. What works today

| Screen | Working |
|---|---|
| Find | Tenders table, Railways register, AI analysis (needs sign-in), summary cards, "Needs you today" list |
| Decide | Waiting for a decision, Not participated |
| Prepare | Costing pending table; Bid pack layout (structure only, no data) |
| Submitted | Submitted bids table, EMD tracker |
| Results | Results to enter, We are L1, L1 contract pending, L1 contract received, and the bids table where results are entered |
| Master data | Supply history, Performance certificates, overview counts for type tests, certificates and the experience chain |

Done on 7 Dec 2026:

1. **EMD tracker fixed.** It showed "Failed to fetch EMD records" with 0 rows. The data was always there; the page cancelled its own request and then reported the cancellation as a failure. Fixed, with an automated check that reproduces the old fault.
2. **Results page built** as a view over the Submitted bids data.
3. **Master data overview** now shows real counts from the tables the app already has.

These three have passed code checks but have not yet been seen in a signed-in browser session. See section 7.

## 3. What is missing, item by item

### 3.1 Bid / no-bid score (Decide) — group A

- **Missing:** a 0–100 score per tender with a Bid / Review / No-bid band and the reasons behind it.
- **Why:** no scoring rule has been agreed. The guide proposes weights (relevance 25%, eligibility 25%, past result 20%, price 20%, practicality 10%) and bands (70+ Bid, 45–69 Review, below 45 No-bid) but marks them as PROPOSED.
- **Also depends on:** three inputs that do not exist yet: QR result (3.6), win rate per utility (3.3) and price view (3.2). Only AI relevance, deadline, EMD and value are available today.
- **Needed:** approval of weights and bands by Puja / Deepakji; then items 3.2, 3.3 and 3.6.

### 3.2 AI price assessment (Decide and Bid pack 4a) — group B

- **Missing:** our earlier quotes to the same utility for the same item family, with L1 rate, our rank, result, each adjusted to today's raw material rates, and a suggested price band.
- **Why:**
  - Past quotes live in the ERP quotation dump (TENDER DUMP sheet, QTN DUMP tab, about 92,890 rows). This is not synced into the dashboard.
  - There is no "item family" key (type, kV, cores, size, conductor) to say two items are comparable. It has to be derived from the Specification Master (about 20,252 rows), which is also not synced and is access-restricted.
  - L1 and rank are filled for only part of the submitted bids, so the history would be thin.
  - The RM adjustment needs BOM weights and dated circular rates joined per item, which the dashboard does not hold.
- **Needed:** Viewer access for the app's service account on TENDER DUMP and Specification Master; confirmation of who owns TENDER DUMP and when it refreshes; results entered for past bids.

### 3.3 Results – remaining parts — groups A and C

| Part | Missing | Why |
|---|---|---|
| Win rate | Won / (Won + Lost) per period, utility, item type | The Won / Lost / Open rule is not agreed. Also, the existing "We Lost" count treats a blank rank as lost, so a win rate computed today would be wrong until results are entered. |
| Won and lost with reason | Mandatory reason for Lost (price / technical / other) and price gap to L1 in % | No field for a lost reason. The existing "reason" field is used for "reason for not participated". Needs a new field. |
| Award | LOI / PO number and date, creating the contract record and handing over to PV set-up | The LOI / PO field and contract number exist on the docket. The hand-over to a contract record and to PV does not exist; PV set-up is in a separate system. |
| Result sync status | Per docket: last fetched, OK or error text, retry | The status and error are stored per docket but not shown. No retry action exists. Build work only. |
| Results to enter | Guide says "L1 or our rank blank" | Screen counts "our rank blank" only, and includes cancelled and disqualified tenders, as the existing flow does. Small build item. |

- **Needed:** decision on the Won / Lost / Open rule; then development time.

### 3.4 Master data – document library — group B

- **Missing:** the Documents table, the Company, Financials, Technical and Templates & rates sections, and ISO / BIS / RDSO / utility approvals under Certificates & tests.
- **Why:** these documents are not in the dashboard at all. Per the tech spec they are in office server and Drive folders (not indexed), with Accounts and the CA, and in several Google sheets. No table exists to hold a document with its validity date, owner and status.
- **Effect:** "Expired" and "Expiring in 60 days" currently count **type tests only**, because that is the only document type in the app with a validity date.
- **Needed:**
  1. Accounts to say where company documents, financial statements, CA and solvency certificates are kept and who owns their validity.
  2. Approval to add new database tables (documents, financial year figures, standard terms).
  3. A one-time upload by each document owner, with validity dates.
  4. Service account access to the NEW TYPE TEST sheet and the PREE APPROVED GTP responses sheet.

### 3.5 Master data – experience chain — groups B and C

The chain is Purchase order → Supply history → Performance certificate → Type test.

| Link | State today | Why incomplete |
|---|---|---|
| Supply → certificate | Working, by PO number | Only an exact PO match. No normalised key (spaces, slashes, leading zeros), no "possible match" list for a person to confirm. |
| Supply → type test | Partly: by item code | Does not check that the type test was valid on the supply date, and does not match by item family and kV. Needs the item family key (see 3.2). |
| Supply → docket / tender | Not built | Docket No is filled on only 682 of 40,160 supply rows (per the tech spec). The link has to go through the ERP contract and quotation dumps, which are not synced. |
| Open one record, see the other three | Not built | Build work, after the links above. |

- **Performance certificates read:** the app stores PO number and issue date read from each certificate. It does not store kV, item code, quantity or value, which the QR assessment needs. This needs a further AI extraction step with a review queue.
- **Needed:** access to TENDER DUMP (CONT DUMP and QTN DUMP tabs); development time.

### 3.6 Bid pack (Prepare), heads 1–6 — group B

The layout is built. No head has data. There is also no way yet to open a bid pack for a chosen tender.

| Head | Missing | Why |
|---|---|---|
| 1 Common documents | Required list from the tender matched to the latest valid copy | No document library (3.4) |
| 2 QR assessment | Each qualifying clause marked Met / Noted / Gap with proof | Turnover and net worth figures, BIS licences and capacity are not in the app; past supply proof needs the full chain (3.5) and the item family key |
| 3 Technical | BOQ lines mapped to ERP items, GTP, deviation sheet | Needs the item family parser, Specification Master and the approved GTP list |
| 4 Financial | Costing draft, margin against floor, EMD request, Approve price | Costing runs are in the separate Enquiry platform; the link to this dashboard is not built |
| 4a AI price assessment | See 3.2 | See 3.2 |
| 5 Commercial | Tender term against our standard term, differences flagged | Our standard commercial terms have never been recorded anywhere as data. Tender-side fields (validity, ePBG, inspection, arbitration and others) already exist. |
| 6 Final check and submit | Clause ticks, file naming, sign-off, receipt | Depends on heads 1–5 |
| Heads ready | Count of heads with nothing pending | Depends on heads 1–6 |
| Gaps found in bids (Master data card) | Number of QR clauses ending as Gap | Depends on head 2 |

- **Needed:** everything in 3.4 and 3.5; standard terms entered once by Puja; a decision on how the dashboard reads costing from the Enquiry platform.
- **Possible early step:** head 5 could show the tender-side terms for a chosen tender now, without the comparison.

### 3.7 Global search (top bar) — group C

- **Missing:** one search box over docket no, tender / NIT / GeM no, contract no, client, tender brief and item.
- **Why:** not started. The app only has per-column filters inside each table. Nothing external is needed.
- **Needed:** development time. It is last in the guide's own build order.

### 3.8 Reminders for expiring documents — group A

- **Missing:** reminders to the document owner at 60 / 30 / 7 days.
- **Why:** recipients and days are not decided, and it is not decided whether reminders may be sent automatically or need approval first. Also depends on the document library (3.4).

### 3.9 Smaller gaps

| Item | State | Why |
|---|---|---|
| Home: Deadlines in 7 days, Win rate cards | Not implemented | Win rate as in 3.3; the deadline card is build work |
| Home: MSE / MII preference filter | Not implemented | Build work |
| Decide / Prepare lists: Item Schedule, Proposed ERP Items, Type Test, Costing File, Comparative Chart | Blank for most dockets | Data is not entered; will fill once heads 3 and 4 exist |
| EMD records | Docket No on only 26 of 1,039; rank and PO status empty | Source data; EMD has to be joined by tender number instead |
| Supply history | 1,865 rows with no item schedule | Source data |

## 4. Decisions needed

| # | Decision | From | Unblocks |
|---|---|---|---|
| 1 | Bid / no-bid weights and bands | Puja / Deepakji | 3.1 |
| 2 | What counts as Won, Lost and Open | Puja / Deepakji | Win rate, 3.1, 3.2 |
| 3 | Reminder recipients and days; auto-send or approval first | Puja | 3.8 |
| 4 | Approval to add new tables to the database | Puja / IT | 3.4, 3.5, 3.6 |
| 5 | Our standard commercial terms, entered once | Puja | Head 5 |
| 6 | How this dashboard reads costing from the Enquiry platform | Puja / IT | Head 4 |
| 7 | Build order (guide proposes: Results → Master data and chain → price assessment → score → bid pack → search) | Puja | Planning |

## 5. Data and access needed

| # | What | From |
|---|---|---|
| 1 | Viewer access for the app's service account on TENDER DUMP (QTN DUMP, CONT DUMP); owner and refresh time confirmed | Samrat / IT |
| 2 | Viewer access on Specification Master and PREE APPROVED GTP (both restricted) | Samrat |
| 3 | Access to the NEW TYPE TEST sheet | Tech support |
| 4 | Location and owner of company documents, financial statements, CA and solvency certificates | Accounts |
| 5 | Table names behind Performance certificates, Master item list and Submitted bids; the job that refreshes supply history | Asmita |
| 6 | Which tab is DRUM COST; the "main metals" list for provisional PV indices | Puja |
| 7 | L1 and rank entered for past submitted bids | Tender team |

## 6. What can start without waiting

1. Global search.
2. Result sync status per docket, with retry.
3. Lost reason and price gap (one new field).
4. "Results to enter" tightened to "L1 or rank blank", excluding cancelled tenders.
5. Type test validity checked against the supply date.
6. Normalised PO matching with a "possible match" list.
7. Head 5 showing the tender-side terms for a chosen tender.

## 7. Not yet verified

- The EMD fix, the Results page and the Master data counts passed code checks and load without error, but have not been viewed in a signed-in browser.
- The Master data counts have not been compared against the source figures.
- Row counts and fill rates quoted above (40,160 supply rows, 682 with docket, 1,039 EMD records, 26 with docket, 92,890 quotation rows and others) are taken from the tech spec of 7 Dec 2026, not re-counted.
- None of this work is committed to the repository yet.
