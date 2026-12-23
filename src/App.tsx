import { useEffect } from 'react';
import { ThemeToggle } from './components/ThemeToggle';
import { useFavorites } from './lib/favorites';
import { useHashRoute } from './lib/router';
import { useTheme } from './lib/theme';
import { HomePage } from './pages/HomePage';
import { ToolPage } from './pages/ToolPage';
import { getTool } from './tools/registry';

export default function App() {
  const route = useHashRoute();
  const [theme, toggleTheme] = useTheme();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const currentTool = route.name === 'tool' ? getTool(route.id) : undefined;

  useEffect(() => {
    document.title =
      route.name === 'tool' ? `${currentTool ? currentTool.name : 'Tool not found'} · Developer Toolbox` : 'Developer Toolbox';
    window.scrollTo(0, 0);
  }, [route, currentTool]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <span className="brand-mark" aria-hidden="true">
              &lt;/&gt;
            </span>
            <span>Developer Toolbox</span>
          </a>
          <nav className="topbar-nav" aria-label="Main">
            <a className="topbar-link" href="#/">
              All tools
            </a>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </nav>
        </div>
      </header>
      <main className="container">
        {route.name === 'home' ? (
          <HomePage favorites={favorites} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />
        ) : (
          <ToolPage id={route.id} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />
        )}
      </main>
      <footer className="footer">
        <p>Runs fully in your browser. Only your theme and favorites are saved locally.</p>
      </footer>
    </div>
  );
}
