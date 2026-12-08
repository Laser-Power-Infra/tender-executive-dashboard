import { ActivityView } from "@/components/v2/activity/view";
import { CredentialsView } from "@/components/v2/credentials/view";
import { ItemsView } from "@/components/v2/items/view";
import { SopView } from "@/components/v2/sop/view";
import { Sections } from "@/components/v3/ui/sections";

export default function SettingsPage() {
  return (
    <Sections
      label="Settings"
      sections={[
        { id: "items", label: "Master item list", content: <ItemsView /> },
        { id: "links", label: "Links and passwords", content: <CredentialsView /> },
        { id: "sop", label: "SOP", content: <SopView /> },
        { id: "activity", label: "Activity", content: <ActivityView /> },
      ]}
    />
  );
}
