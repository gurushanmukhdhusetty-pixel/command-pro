import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cinzel/600.css';
import '@fontsource-variable/manrope';
import './styles/base.css';
import './styles/ui.css';
import './styles/pages.css';
import App from './App';
import { RatesProvider } from './lib/rates';
import { StoreProvider } from './lib/store';
import { SmoothScroll } from './lib/motion';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <RatesProvider>
        <StoreProvider>
          <SmoothScroll>
            <App />
          </SmoothScroll>
        </StoreProvider>
      </RatesProvider>
    </BrowserRouter>
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
