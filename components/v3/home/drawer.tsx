import { dateText } from "@/components/v2/data-table/cells";
import { Badge, Dash } from "@/components/v2/ui/field";
import type { Row } from "@/components/v2/tenders/cells";

const DATE_FIELDS = new Set([
  "deadline",
  "previousDeadline",
  "tenderOpeningDate",
  "reverseAuctionDate",
  "reverseAuctionStartDate",
  "reverseAuctionEndDate",
  "emdValidity",
  "scrapedDate",
]);

/** Every field that left the table, in the groups the mapping guidelines name. */
const GROUPS: { title: string; fields: [key: string, label: string][] }[] = [
  {
    title: "Bid calendar",
    fields: [
      ["deadline", "Submission deadline"],
      ["previousDeadline", "Previous deadline"],
      ["technicalClarificationTimeAllowed", "Technical clarification time"],
      ["tenderOpeningDate", "Bid opening"],
      ["reverseAuctionApplicable", "Reverse auction applicable"],
      ["reverseAuctionStartDate", "Reverse auction start"],
      ["reverseAuctionEndDate", "Reverse auction end"],
      ["raQualificationRule", "RA qualification rule"],
      ["bidOfferValidity", "Bid offer validity"],
      ["bidValidityExpired", "Bid validity expired"],
    ],
  },
  {
    title: "Items",
    fields: [
      ["itemCategory", "Item category"],
      ["category", "Category"],
      ["subCategory", "Sub category"],
      ["size", "Size"],
      ["totalQuantity", "Total quantity"],
      ["proposedErpItemName", "Proposed ERP item name"],
      ["proposedErpQuantity", "Proposed ERP quantity"],
    ],
  },
  {
    title: "Buyer",
    fields: [
      ["ministryStateName", "Ministry / state"],
      ["departmentName", "Department"],
      ["officeName", "Office"],
      ["consigneesReportingOfficer", "Consignees / reporting officer"],
      ["location", "Location"],
      ["locationCount", "Location count"],
      ["state", "State"],
      ["tenderFor", "Tender for"],
    ],
  },
  {
    title: "EMD",
    fields: [
      ["emd", "EMD"],
      ["documentFees", "Document fees"],
      ["emdPaymentMode", "Payment mode"],
      ["bgNoUtrNo", "BG no / UTR no"],
      ["emdValidity", "EMD validity"],
      ["advisoryBank", "Advisory bank"],
      ["beneficiaryBankDetails", "Beneficiary bank details"],
    ],
  },
  {
    title: "Result",
    fields: [
      ["currentStatus", "Current status"],
      ["bidStatus", "Bid status"],
      ["ourRank", "Our rank"],
      ["ourValue", "Our value"],
      ["loiPoNoAndDate", "LOI / PO no and date"],
    ],
  },
  {
    title: "Decision",
    fields: [
      ["app", "APP"],
      ["aps", "APS"],
      ["apm", "APM"],
      ["participated", "Participated"],
      ["reason", "Reason for not participation"],
      ["reasonForNotAPM", "Reason for not approval"],
      ["remarks", "Remarks"],
      ["finalRemarks", "Final remarks"],
    ],
  },
  {
    title: "Links",
    fields: [
      ["docketNo", "Docket no"],
      ["contractNo", "Contract no"],
    ],
  },
  {
    title: "Source",
    fields: [
      ["scrapedDate", "Scraped date"],
      ["source", "Portal"],
      ["website", "Website"],
      ["currency", "Currency"],
      ["parseStatus", "Parse status"],
      ["sheetStatus", "Sheet status"],
      ["markedStatus", "Marked status"],
      ["slNo", "Sl no"],
    ],
  },
];

function display(key: string, value: string | undefined): string {
  if (!value) return "";
  if (value === "true") return "Yes";
  if (value === "false") return "No";
  return DATE_FIELDS.has(key) ? dateText(value, "d MMM yyyy") || value : value;
}

export function TenderDrawer({
  row,
  assignedTo,
}: {
  row: Row;
  assignedTo: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg bg-sunken px-3 py-2">
        <div className="font-medium">
          {row.organization || "No organisation"}
        </div>
        {row.tenderBrief && (
          <div className="mt-0.5 text-ink-2">{row.tenderBrief}</div>
        )}
        <div className="mt-0.5 text-xs text-ink-2">
          Assigned to: {assignedTo || "nobody"}
        </div>
      </div>

      <ul>
        {["Bid / no-bid score", "Document checklist"].map((name) => (
          <li
            key={name}
            className="flex items-center gap-2 border-b py-1.5 last:border-b-0"
          >
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <Badge>Not implemented</Badge>
          </li>
        ))}
      </ul>

      {GROUPS.map((group) => (
        <section
          key={group.title}
          className="flex flex-col gap-3 border-t pt-4"
        >
          <h3 className="font-semibold">{group.title}</h3>
          <dl className="grid grid-cols-2 gap-3">
            {group.fields.map(([key, label]) => (
              <div key={key} className="min-w-0">
                <dt className="type-label text-ink-3">{label}</dt>
                <dd className="wrap-break-word tabular-nums">
                  {display(key, row[key]) || <Dash />}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
