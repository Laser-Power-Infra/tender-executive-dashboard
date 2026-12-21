import { MailDocumentsView } from "@/components/v2/mail-documents/view";
import { PerformanceCertificatesView } from "@/components/v2/performance-certificates/view";
import { SupplyHistoryView } from "@/components/v2/supply-history/view";
import { MasterDataOverview } from "@/components/v3/master-data/overview";
import { Sections } from "@/components/v3/ui/sections";

export default function MasterDataPage() {
  return (
    <Sections
      label="Master data"
      sections={[
        { id: "overview", label: "Overview", content: <MasterDataOverview /> },
        {
          id: "supply",
          label: "Supply history",
          content: <SupplyHistoryView />,
        },
        {
          id: "certificates",
          label: "Performance certificates",
          content: <PerformanceCertificatesView />,
        },
        { id: "mail-documents", label: "Mail documents", content: <MailDocumentsView /> },
      ]}
    />
  );
}
