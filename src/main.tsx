import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        registration.update().catch(() => {});
      }
    },
    onRegisterError() {
      // Service worker registration may fail in restricted sandboxes; ignore gracefully.
    },
  });
}

declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

function emitGmpQuotaExceeded() {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
}

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const joined = args.map((item) => String(item ?? '')).join(' ');
  if (
    joined.includes('OverQuotaMapError') ||
    joined.includes('QuotaExceededError')
  ) {
    emitGmpQuotaExceeded();
  }
  origConsoleError.apply(console, args);
};

window.gm_authFailure = () => {
  emitGmpQuotaExceeded();
};

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
