import { AiAnalysisView } from "@/components/v2/ai-analysis/view";
import { RailwaysView } from "@/components/v2/railways/view";
import { HomeView } from "@/components/v3/home/view";
import { Sections } from "@/components/v3/ui/sections";

export default function FindPage() {
  return (
    <Sections
      label="Find"
      sections={[
        { id: "tenders", label: "Tenders", content: <HomeView /> },
        { id: "ai", label: "AI analysis", content: <AiAnalysisView /> },
        { id: "railways", label: "Railways", content: <RailwaysView /> },
      ]}
    />
  );
}
