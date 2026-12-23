// Optional visit counter (GoatCounter). Cookieless and off by default.
// It loads only when VITE_GOATCOUNTER_CODE is set at build time.
// The CLI never imports this file and makes no network requests.
export function initAnalytics(): void {
  const code = import.meta.env.VITE_GOATCOUNTER_CODE;
  if (typeof code !== 'string' || code.trim() === '') return;

  const script = document.createElement('script');
  script.async = true;
  script.dataset.goatcounter = `https://${code.trim()}.goatcounter.com/count`;
  script.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(script);
}
