import { ParticipationView } from "@/components/v2/pre-participation/view";
import { NotImplemented } from "@/components/v3/ui/not-implemented";
import { Sections } from "@/components/v3/ui/sections";

export default function DecidePage() {
  return (
    <Sections
      label="Decide"
      sections={[
        { id: "waiting", label: "Waiting for a decision", content: <ParticipationView scope="home" /> },
        {
          id: "declined",
          label: "Not participated",
          content: <ParticipationView scope="notParticipated" />,
        },
        {
          id: "score",
          label: "Bid / no-bid score",
          content: (
            <NotImplemented
              title="Bid / no-bid score"
              description="A score for each tender waiting for a decision, so the bid or no-bid call starts from the same facts every time. No scoring rule has been agreed yet."
              items={[
                { name: "Score per tender", detail: "From relevance, eligibility, past results with the utility and price" },
                { name: "Reasons behind the score", detail: "Each one linked to the tender page it came from" },
                { name: "AI price assessment", detail: "Our last quotes and L1 for similar tenders of the same utility" },
              ]}
            />
          ),
        },
      ]}
    />
  );
}
