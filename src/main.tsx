import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/schibsted-grotesk/700.css';
import '@fontsource/dm-mono/400.css';
import './styles.css';
import { App } from './App';
import { startSync } from './sync';

registerSW({ immediate: true });
startSync();
createRoot(document.getElementById('root')!).render(<App />);
