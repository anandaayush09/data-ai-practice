import { useEffect, useState } from 'react';
import { saveError, useStore } from './progress';
import { Today } from './screens/Today';
import { Subject, Subjects, OwnConcept } from './screens/Subjects';
import { Concept } from './screens/Concept';
import { Round } from './screens/Round';
import { Test } from './screens/Test';
import { Stories } from './screens/Stories';
import { Guides, Projects } from './screens/Projects';
import { Settings, askLink } from './screens/Settings';

const NAV = [['today', 'Today'], ['learn', 'Subjects'], ['stories', 'Stories'], ['projects', 'Projects'], ['settings', 'Settings']];

const route = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);

export function App() {
  const [[page = 'today', a = '', b = ''], setRoute] = useState(route);
  const { settings } = useStore();
  useEffect(() => {
    const on = () => { setRoute(route()); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    if (settings.theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const current = page === 'c' || page === 'own' ? 'learn' : page === 'round' || page === 'test' || !page ? 'today' : page === 'guides' ? 'projects' : page;
  const concept = page === 'c' ? a : '';

  return (
    <>
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')!.focus(); }}>Skip to content</a>
      <header className="bar">
        <nav aria-label="Main">
          {NAV.map(([id, name]) => <a key={id} href={`#/${id}`} aria-current={current === id ? 'page' : undefined}>{name}</a>)}
        </nav>
        <a className="button primary" href={askLink(settings.companionUrl, concept || 'new')} target={settings.companionUrl ? '_blank' : undefined} rel="noreferrer">Ask</a>
      </header>
      <main id="content" tabIndex={-1}>
        {saveError && <p className="result fail" role="alert">{saveError}</p>}
        {page === 'learn' ? (a ? <Subject id={a} /> : <Subjects />)
          : page === 'c' ? <Concept key={a} id={a} tab={b} />
            : page === 'own' ? <OwnConcept id={a} />
              : page === 'round' ? <Round slot={a} />
                : page === 'test' ? <Test />
                : page === 'stories' ? <Stories />
                  : page === 'projects' ? <Projects key={a} open={a} />
                    : page === 'guides' ? <Guides key={a} open={a} />
                      : page === 'settings' ? <Settings />
                        : <Today sub={a} />}
      </main>
    </>
  );
}
