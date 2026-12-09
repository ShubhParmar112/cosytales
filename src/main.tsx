import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gloock/400.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import '@fontsource/caveat/600.css';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './App';

// Always begin at the opening, never halfway down from a previous visit.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
