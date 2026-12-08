import { EmdView } from "@/components/v2/emd/view";
import { ParticipationView } from "@/components/v2/pre-participation/view";
import { Sections } from "@/components/v3/ui/sections";

export default function SubmittedPage() {
  return (
    <Sections
      label="Submitted"
      sections={[
        {
          id: "bids",
          label: "Submitted bids",
          content: <ParticipationView scope="postParticipation" />,
        },
        { id: "emd", label: "EMD tracker", content: <EmdView /> },
      ]}
    />
  );
}
