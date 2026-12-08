import { ParticipationView } from "@/components/v2/pre-participation/view";
import { BidPackView } from "@/components/v3/prepare/bid-pack";
import { Sections } from "@/components/v3/ui/sections";

export default function PreparePage() {
  return (
    <Sections
      label="Prepare"
      sections={[
        {
          id: "costing",
          label: "Costing pending",
          content: <ParticipationView scope="quotationPending" />,
        },
        {
          id: "pack",
          label: "Bid pack",
          content: <BidPackView />,
        },
      ]}
    />
  );
}
