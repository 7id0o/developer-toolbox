import { getTool } from '../tools/registry';

interface ToolPageProps {
  id: string;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
}

export function ToolPage({ id, isFavorite, onToggleFavorite }: ToolPageProps) {
  const tool = getTool(id);
  if (!tool) {
    return (
      <section className="tool-page">
        <div className="tool-header">
          <div>
            <a className="back-link" href="#/">
              &larr; All tools
            </a>
            <h1>Tool not found</h1>
            <p className="tool-desc">
              There is no tool named “{id}”. <a href="#/">Go back to all tools</a>.
            </p>
          </div>
        </div>
      </section>
    );
  }
  const Component = tool.component;
  return <Component isFavorite={isFavorite(tool.id)} onToggleFavorite={() => onToggleFavorite(tool.id)} />;
}
