import { Icon } from "./icon";
import type { SourceLink } from "@/lib/sources";

export function SourcesCard({ sources }: { sources: SourceLink[] }) {
  return (
    <div className="side-card">
      <h2>Quellen &amp; Rechtsgrundlagen</h2>
      <div className="side-links">
        {sources.map((source) => (
          <a
            className="side-link"
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="ExternalLink" size={14} />
            {source.label}
          </a>
        ))}
      </div>
    </div>
  );
}
