import { Badge } from "@/components/v2/ui/field";
import { Page, PageHeader } from "@/components/v2/ui/page";

/**
 * A view from the new design whose logic does not exist yet. It names what
 * will be here and shows no figures: nothing on it is computed.
 */
export function NotImplemented({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  /** The parts of the view, each still to be built. */
  items?: { name: string; detail?: string }[];
}) {
  return (
    <Page className="overflow-y-auto">
      <PageHeader
        title={title}
        meta={<Badge tone="warn">Not implemented</Badge>}
      />
      <p className="max-w-prose text-ink-2">{description}</p>
      {items && (
        <ul className="card shrink-0 rounded-sm bg-surface">
          {items.map((item) => (
            <li
              key={item.name}
              className="flex items-center gap-3 border-b px-3 py-2 last:border-b-0"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{item.name}</span>
                {item.detail && (
                  <span className="block text-xs text-ink-2">
                    {item.detail}
                  </span>
                )}
              </span>
              <Badge>Not implemented</Badge>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
