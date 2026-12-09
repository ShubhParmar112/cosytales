import { useCallback, useEffect, useState } from 'react';
import { Opening } from './components/sections/Opening';
import { Nav } from './components/navigation/Nav';
import { Hero } from './components/sections/Hero';
import { Story } from './components/sections/Story';
import { Gallery } from './components/gallery/Gallery';
import { LanguageHeart } from './components/sections/LanguageHeart';
import { Letter } from './components/sections/Letter';
import { Playground } from './components/games/Playground';
import { Gift } from './components/interactive/Gift';
import { BirthdayCake } from './components/sections/BirthdayCake';
import { Finale } from './components/sections/Finale';
import { CharacterStage } from './components/characters/CharacterStage';
import { TapHearts } from './components/animations/TapHearts';
import { useReveal } from './hooks/useReveal';
import { useRest } from './hooks/useRest';

export function App() {
  const [opened, setOpened] = useState(false);
  useReveal(opened);
  useRest(opened);

  const onOpened = useCallback(() => {
    setOpened(true);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
    window.setTimeout(() => document.getElementById('hero-title')?.focus({ preventScroll: true }), 50);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', !opened);
  }, [opened]);

  return (
    <>
      {!opened && <Opening onOpened={onOpened} />}
      <Nav visible={opened} />
      <main id="main" aria-hidden={!opened || undefined} inert={!opened || undefined}>
        <Hero />
        <Story />
        <Gallery />
        <LanguageHeart />
        <Letter />
        <Playground />
        <Gift />
        <BirthdayCake />
        <Finale />
      </main>
      <CharacterStage active={opened} />
      <TapHearts active={opened} />
    </>
  );
}
