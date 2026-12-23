import type { ToolMeta } from '../tools/registry';
import { StarIcon } from './StarIcon';

interface ToolCardProps {
  tool: ToolMeta;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function ToolCard({ tool, isFavorite, onToggleFavorite }: ToolCardProps) {
  return (
    <li className="tool-card">
      <a className="tool-card-link" href={`#/tool/${tool.id}`}>
        <span className="tool-glyph" aria-hidden="true">
          {tool.glyph}
        </span>
        <span className="tool-card-body">
          <span className="tool-card-name">{tool.name}</span>
          <span className="tool-card-desc">{tool.description}</span>
        </span>
      </a>
      <button
        type="button"
        className={`fav-btn${isFavorite ? ' is-active' : ''}`}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        onClick={onToggleFavorite}
      >
        <StarIcon filled={isFavorite} />
      </button>
    </li>
  );
}
