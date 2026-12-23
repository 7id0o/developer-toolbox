import { StarIcon } from './StarIcon';

interface ToolHeaderProps {
  title: string;
  description: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function ToolHeader({ title, description, isFavorite, onToggleFavorite }: ToolHeaderProps) {
  return (
    <div className="tool-header">
      <div>
        <a className="back-link" href="#/">
          &larr; All tools
        </a>
        <h1>{title}</h1>
        <p className="tool-desc">{description}</p>
      </div>
      <button
        type="button"
        className={`btn fav-toggle${isFavorite ? ' is-active' : ''}`}
        aria-pressed={isFavorite}
        onClick={onToggleFavorite}
      >
        <StarIcon filled={isFavorite} />
        {isFavorite ? 'Favorited' : 'Favorite'}
      </button>
    </div>
  );
}
