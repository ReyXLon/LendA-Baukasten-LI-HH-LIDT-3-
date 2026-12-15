import { REPO_URL, showImpressum } from '../../config/legal';

export function Footer() {
  return (
    <footer className="app-footer no-print">
      <span>LendA-Baukasten · v0.6.1 · Entwicklungsstand · community-getriebenes Entwicklungsprojekt, Inhalte ohne fachliche Freigabe</span>
      <nav aria-label="Rechtliches und Quellcode">
        {showImpressum() && <a href="#/impressum">Impressum</a>}
        <a href="#/datenschutz">Datenschutz</a>
        <a href={REPO_URL} rel="noopener">Quellcode auf GitHub</a>
      </nav>
    </footer>
  );
}
