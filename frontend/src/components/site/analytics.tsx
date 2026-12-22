'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { readConsent } from './consent';
import { API_BASE_URL, API_ENABLED } from '@/lib/data';

const GA = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
const PLAUSIBLE = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC;

function ids() {
  const get = (key: string) => {
    let value = window.localStorage.getItem(key);
    if (!value) {
      value = crypto.randomUUID();
      window.localStorage.setItem(key, value);
    }
    return value;
  };
  let session = window.sessionStorage.getItem('signal-session');
  if (!session) {
    session = crypto.randomUUID();
    window.sessionStorage.setItem('signal-session', session);
  }
  return { visitorId: get('signal-visitor'), sessionId: session };
}

/** First-party analytics: always on, no cookies, no third party. */
function useFirstPartyTracking() {
  const pathname = usePathname();
  useEffect(() => {
    if (!API_ENABLED) return;
    const { visitorId, sessionId } = ids();
    const started = Date.now();
    const send = (type: string, duration = 0) => {
      const body = JSON.stringify({
        type,
        path: pathname || '/',
        sessionId,
        visitorId,
        referrer: document.referrer || undefined,
        device: window.innerWidth < 768 ? 'mobile' : 'desktop',
        browser: navigator.userAgent.includes('Firefox')
          ? 'Firefox'
          : navigator.userAgent.includes('Edg')
            ? 'Edge'
            : navigator.userAgent.includes('Chrome')
              ? 'Chrome'
              : 'Safari',
        duration,
      });
      fetch(`${API_BASE_URL}/analytics/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => undefined);
    };
    send('page_view');
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement)?.closest('a,button');
      if (!target) return;
      const label = target.getAttribute('data-track') ?? target.textContent?.trim().slice(0, 60);
      if (label) send(`click:${label}`, Math.round((Date.now() - started) / 1000));
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      send('page_exit', Math.round((Date.now() - started) / 1000));
    };
  }, [pathname]);
}

export function AnalyticsScripts() {
  const [consented, setConsented] = useState(false);
  useFirstPartyTracking();

  useEffect(() => {
    setConsented(readConsent());
    const handler = (event: Event) => setConsented(Boolean((event as CustomEvent).detail));
    window.addEventListener('signal-consent', handler);
    return () => window.removeEventListener('signal-consent', handler);
  }, []);

  const thirdPartyAllowed = consented && process.env.NEXT_PUBLIC_ENABLE_ANALYTICS !== 'false';

  return (
    <>
      {thirdPartyAllowed && GA ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}
      {thirdPartyAllowed && CLARITY ? (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");`}
        </Script>
      ) : null}
      {thirdPartyAllowed && PLAUSIBLE ? (
        <Script
          defer
          data-domain={PLAUSIBLE}
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
      ) : null}
      {thirdPartyAllowed && UMAMI_ID && UMAMI_SRC ? (
        <Script defer src={UMAMI_SRC} data-website-id={UMAMI_ID} strategy="afterInteractive" />
      ) : null}
    </>
  );
}
