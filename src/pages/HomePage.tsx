import { useMemo, useState } from 'react';
import { Message } from '../components/Message';
import { ToolCard } from '../components/ToolCard';
import { CATEGORIES, categoryLabel, TOOLS, type ToolMeta } from '../tools/registry';

interface HomePageProps {
  favorites: string[];
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
}

function matchesQuery(tool: ToolMeta, query: string): boolean {
  const haystack = [tool.name, tool.description, categoryLabel(tool.category), ...tool.keywords]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export function HomePage({ favorites, isFavorite, onToggleFavorite }: HomePageProps) {
  const [query, setQuery] = useState('');
  const trimmed = query.trim();
  const searching = trimmed !== '';

  const results = useMemo(() => (searching ? TOOLS.filter((tool) => matchesQuery(tool, trimmed)) : []), [searching, trimmed]);
  const favoriteTools = useMemo(
    () => favorites.map((id) => TOOLS.find((tool) => tool.id === id)).filter((tool): tool is ToolMeta => tool !== undefined),
    [favorites],
  );

  const renderGrid = (tools: ToolMeta[]) => (
    <ul className="tool-grid">
      {tools.map((tool) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          isFavorite={isFavorite(tool.id)}
          onToggleFavorite={() => onToggleFavorite(tool.id)}
        />
      ))}
    </ul>
  );

  return (
    <div className="home">
      <section className="hero">
        <h1>Developer Toolbox</h1>
        <p className="hero-desc">
          {TOOLS.length} everyday developer utilities in one fast page. Everything runs locally in your browser.
          No accounts, no tracking, no uploads.
        </p>
        <div className="search-wrap">
          <label className="sr-only" htmlFor="tool-search">
            Search tools
          </label>
          <input
            id="tool-search"
            className="input search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools, for example: json, hash, color"
            autoComplete="off"
          />
        </div>
      </section>

      {searching ? (
        <section aria-label="Search results">
          <h2 className="section-title">
            Results <span className="count">{results.length}</span>
          </h2>
          {results.length > 0 ? renderGrid(results) : <Message kind="info">No tools match “{trimmed}”.</Message>}
        </section>
      ) : (
        <>
          {favoriteTools.length > 0 && (
            <section aria-label="Favorites">
              <h2 className="section-title">Favorites</h2>
              {renderGrid(favoriteTools)}
            </section>
          )}
          {CATEGORIES.map((category) => {
            const tools = TOOLS.filter((tool) => tool.category === category.id);
            if (tools.length === 0) return null;
            return (
              <section key={category.id} aria-label={category.label}>
                <h2 className="section-title">{category.label}</h2>
                {renderGrid(tools)}
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
