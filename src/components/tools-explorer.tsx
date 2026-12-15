"use client";

import { useMemo, useState } from "react";
import { Icon } from "./icon";
import { ToolCard, type ToolCardData } from "./tool-card";
import type { ToolCategory } from "@/lib/tool-categories";

export function ToolsExplorer({
  tools,
  categories,
}: {
  tools: ToolCardData[];
  categories: ToolCategory[];
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const categoryMatches = activeCategory === "all" || tool.category === activeCategory;
      if (!categoryMatches) return false;
      if (!q) return true;
      return [tool.name, tool.description, tool.slug]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [tools, query, activeCategory]);

  return (
    <div className="explorer">
      <div className="explorer-bar">
        <div className="search-box">
          <label htmlFor="tool-search" className="sr-only">
            Tools durchsuchen
          </label>
          <Icon name="Search" size={17} />
          <input
            id="tool-search"
            className="input"
            type="search"
            placeholder="Tool suchen, z. B. XRechnung, Skonto, IBAN …"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <span className="filter-count" aria-live="polite">
          {filtered.length} von {tools.length} Tools
        </span>
      </div>

      <div className="pill-row" role="group" aria-label="Nach Bereich filtern">
        <button
          type="button"
          className={`pill ${activeCategory === "all" ? "active" : ""}`}
          onClick={() => setActiveCategory("all")}
          aria-pressed={activeCategory === "all"}
        >
          Alle
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`pill ${activeCategory === category.id ? "active" : ""}`}
            onClick={() => setActiveCategory(category.id)}
            aria-pressed={activeCategory === category.id}
          >
            <Icon name={category.icon} size={14} />
            {category.shortName}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>Keine passenden Tools gefunden</h3>
          <p>
            Versuchen Sie einen anderen Suchbegriff oder setzen Sie den Filter
            zurück. Alle 30 Werkzeuge finden Sie ohne Suche im Register.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm mt-16"
            onClick={() => {
              setQuery("");
              setActiveCategory("all");
            }}
          >
            Suche zurücksetzen
          </button>
        </div>
      ) : (
        categories.map((category) => {
          const items = filtered.filter((tool) => tool.category === category.id);
          if (items.length === 0) return null;
          return (
            <section className="explorer-section" id={category.id} key={category.id}>
              <h2>
                {category.name} <span>{items.length} Tools</span>
              </h2>
              <div className="tool-grid">
                {items.map((tool) => (
                  <ToolCard key={tool.slug} tool={tool} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
