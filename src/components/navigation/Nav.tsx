import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import './nav.css';

const LINKS = [
  { href: '#story', label: 'Our story' },
  { href: '#photos', label: 'Photos' },
  { href: '#languages', label: 'Every language' },
  { href: '#letter', label: 'The letter' },
  { href: '#play', label: 'Play' },
  { href: '#gift', label: 'Your gift' },
  { href: '#cake', label: 'Make a wish' },
];

type Tone = 'cream' | 'blush' | 'night';

/** Sections whose sky is not plain morning cream. */
const TONES: Record<string, Tone> = { photos: 'blush', languages: 'night', letter: 'blush', gift: 'blush', cake: 'blush', finale: 'night' };
/** These two fade from cream to blush on the way down. */
const FADES = ['photos', 'gift'];
const THEME: Record<Tone, string> = { cream: '--cream', blush: '--blush', night: '--night-deep' };

/** The colour of the page right behind the bar, so the bar follows the day into night. */
function toneNow(): Tone {
  const y = 34;
  const dusk = Math.min(360, Math.max(220, window.innerHeight * 0.36)); // --dusk
  for (const [id, tone] of Object.entries(TONES)) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (!r || r.top > y || r.bottom <= y) continue;
    if (FADES.includes(id)) return y - r.top > r.height * 0.5 ? 'blush' : 'cream';
    if (tone !== 'night') return tone;
    const dark = r.top + dusk * 0.5 <= y && (id === 'finale' || r.bottom - dusk * 0.5 > y);
    return dark ? 'night' : 'blush';
  }
  return 'cream';
}

export function Nav({ visible }: { visible: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [tone, setTone] = useState<Tone>('cream');
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 24);
      setTone(toneNow());
    };
    on();
    // measuring every section is costly, so look a few times a second, not on every scroll event
    let timer = 0;
    const later = () => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        on();
      }, 120);
    };
    window.addEventListener('scroll', later, { passive: true });
    return () => {
      window.removeEventListener('scroll', later);
      window.clearTimeout(timer);
    };
  }, []);

  // the phone's own status bar follows along
  useEffect(() => {
    const colour = getComputedStyle(document.documentElement).getPropertyValue(THEME[tone]).trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour);
  }, [tone]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <header className={`nav ${visible ? 'is-visible' : ''} ${scrolled || menu ? 'is-solid' : ''} nav--${tone} ${tone === 'night' ? 'on-night' : ''}`}>
      <a className="nav__skip" href="#main">
        Skip to the story
      </a>
      <div className="nav__bar container">
        <a className="nav__mark" href="#top" onClick={() => setMenu(false)}>
          Cosytales
        </a>
        <nav aria-label="Chapters" className="nav__links">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="nav__tools">
          <button
            type="button"
            className="icon-btn nav__menu-btn"
            aria-expanded={menu}
            aria-controls="nav-sheet"
            aria-label={menu ? 'Close chapters' : 'Open chapters'}
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div id="nav-sheet" className={`nav__sheet ${menu ? 'is-open' : ''}`} hidden={!menu}>
        <nav aria-label="Chapters" className="container">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setMenu(false)}>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
