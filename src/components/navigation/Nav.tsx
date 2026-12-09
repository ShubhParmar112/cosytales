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

export function Nav({ visible }: { visible: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <header className={`nav ${visible ? 'is-visible' : ''} ${scrolled || menu ? 'is-solid' : ''}`}>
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
