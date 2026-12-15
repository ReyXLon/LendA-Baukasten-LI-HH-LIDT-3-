import { useEffect, useMemo, useState } from 'react';
import { useRoute } from './services/router';
import { competencyById, areaById, groupById } from './data';
import { cardMatches, matchingExampleCount, modeAllowed } from './services/filters';
import { competencies } from './data';
import { jumpedRecently } from './services/baukasten';
import { useStore } from './hooks/store';
import { Header } from './components/common/Header';
import { Impressum, Datenschutz } from './components/legal/LegalPages';
import { showImpressum } from './config/legal';
import { Footer } from './components/common/Footer';
import { Landing } from './components/landing/Landing';
import { Navigation } from './components/navigation/Navigation';
import { FilterPanel } from './components/filters/FilterPanel';
import { CompetencyView } from './components/competency/CompetencyView';
import { AreaOverview, GroupOverview, Favorites, SearchPage } from './components/competency/Overviews';
import { Baukasten } from './components/competency/Baukasten';
import { FeedbackBasket } from './components/feedback/FeedbackBasket';
import { FeedbackDialog, SettingsDialog, HelpDialog } from './components/feedback/Dialogs';

export function App() {
  const [route, go] = useRoute();
  const { state, setPrefs, dialogTarget } = useStore();
  const [settings, setSettings] = useState(false);
  const [help, setHelp] = useState(false);
  const f = state.filters;
  const narrow = () => window.matchMedia('(max-width: 1200px)').matches;
  const veryNarrow = () => window.matchMedia('(max-width: 860px)').matches;

  useEffect(() => {
    document.documentElement.dataset.text = state.prefs.textSize;
    document.documentElement.dataset.motion = state.prefs.reducedMotion ? 'reduce' : '';
  }, [state.prefs.textSize, state.prefs.reducedMotion]);

  // Auf kleinen Bildschirmen Drawer nach Navigation schließen, Fokus nach oben
  useEffect(() => {
    if (veryNarrow()) setPrefs({ navOpen: false });
    if (narrow()) setPrefs({ filterOpen: false });
    if ((route.kind !== 'competency' || !route.example) && !jumpedRecently()) window.scrollTo({ top: 0 });
    const title = route.kind === 'competency' ? `${route.id} ${competencyById.get(route.id)?.title}` : route.kind === 'area' ? areaById.get(route.id)?.name : route.kind === 'group' ? groupById.get(route.id)?.title : '';
    document.title = `${title ? title + ' · ' : ''}LendA-Baukasten · v0.6.1 · Entwicklungsstand`;
    document.getElementById('main')?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.kind, (route as { id?: string }).id]);

  const matchCount = useMemo(() => {
    const filtering = f.subjects.length + f.grades.length > 0 || f.modes.length > 0;
    if (!filtering) return null;
    if (route.kind === 'competency') return matchingExampleCount(competencyById.get(route.id)!, f);
    let n = 0;
    for (const c of competencies) {
      if (modeAllowed(f, 'ohneki')) n += c.withoutAI.examples.filter((e) => cardMatches(e, f)).length;
      if (modeAllowed(f, 'mitki')) n += c.withAI.examples.filter((e) => cardMatches(e, f)).length;
    }
    return n;
  }, [f, route]);

  const { navOpen, filterOpen } = state.prefs;
  const overlay = (veryNarrow() && navOpen) || (narrow() && filterOpen);

  let page;
  switch (route.kind) {
    case 'home': page = <Landing />; break;
    case 'area': page = <AreaOverview area={areaById.get(route.id)!} />; break;
    case 'group': page = <GroupOverview group={groupById.get(route.id)!} />; break;
    case 'competency': page = <CompetencyView c={competencyById.get(route.id)!} tab={route.tab} example={route.example} />; break;
    case 'baukasten': page = <Baukasten view={route.view} />; break;
    case 'favorites': page = <Favorites />; break;
    case 'feedback': page = <FeedbackBasket />; break;
    case 'legal': page = route.page === 'impressum' ? (showImpressum() ? <Impressum /> : <div className="overview-head"><h1>Seite nicht gefunden</h1><p><a href="#/">Zur Startseite</a></p></div>) : <Datenschutz />; break;
    case 'search': page = <SearchPage q={route.q} />; break;
    default: page = <div className="overview-head"><h1>Seite nicht gefunden</h1><p><a href="#/">Zur Startseite</a></p></div>;
  }

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Zum Inhalt springen</a>
      <Header go={go} initialQuery={route.kind === 'search' ? route.q : ''}
        onSettings={() => setSettings(true)} onHelp={() => setHelp(true)}
        onToggleNav={() => setPrefs({ navOpen: !navOpen })} onToggleFilter={() => setPrefs({ filterOpen: !filterOpen })} />
      <div className={`backdrop${overlay ? ' on' : ''}`} onClick={() => setPrefs({ navOpen: veryNarrow() ? false : navOpen, filterOpen: false })} />
      <div className={`layout${route.kind === 'home' ? ' is-home' : ''}${navOpen ? '' : ' nav-closed'}${filterOpen ? '' : ' filter-closed'}`}>
        <Navigation route={route} />
        <main id="main" tabIndex={-1} className="main" style={{ outline: 'none' }}>
          <div className="main-inner">{page}</div>
        </main>
        <FilterPanel matchCount={matchCount} onClose={() => setPrefs({ filterOpen: false })} />
      </div>
      <Footer />
      {dialogTarget && <FeedbackDialog key={dialogTarget.elementId + (dialogTarget.preview ?? '')} />}
      {settings && <SettingsDialog onClose={() => setSettings(false)} />}
      {help && <HelpDialog onClose={() => setHelp(false)} />}
    </>
  );
}
