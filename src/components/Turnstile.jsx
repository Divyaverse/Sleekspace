'use client';

import { useEffect, useRef } from 'react';

// Cloudflare's official always-pass testing sitekey
const CLOUDFLARE_TEST_SITEKEY = '1x00000000000000000000AA';

/**
 * Cloudflare Turnstile React Component
 * Loads Turnstile explicitly and renders a dark-themed challenge widget
 */
export default function Turnstile({
  siteKey,
  onVerify,
  onError,
  onExpire,
  className = '',
}) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);

  const effectiveSiteKey =
    siteKey ||
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY ||
    CLOUDFLARE_TEST_SITEKEY;

  useEffect(() => {
    let isMounted = true;
    const scriptId = 'cf-turnstile-script';

    const renderWidget = () => {
      if (!isMounted || !window.turnstile || !containerRef.current) return;
      if (widgetIdRef.current !== null) return; // Already rendered

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: effectiveSiteKey,
          theme: 'dark',
          size: 'flexible',
          callback: (token) => {
            if (isMounted) onVerify(token);
          },
          'error-callback': () => {
            if (isMounted && onError) onError();
          },
          'expired-callback': () => {
            if (isMounted && onExpire) onExpire();
          },
        });
      } catch (err) {
        console.error('Turnstile render exception:', err);
      }
    };

    // Check if script is already present
    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = () => renderWidget();
      document.head.appendChild(script);
    } else if (window.turnstile) {
      renderWidget();
    } else {
      script.addEventListener('load', renderWidget);
    }

    return () => {
      isMounted = false;
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch (_) {}
        widgetIdRef.current = null;
      }
    };
  }, [effectiveSiteKey, onVerify, onError, onExpire]);

  return (
    <div className={`turnstile-wrapper my-2.5 min-h-[65px] flex items-center justify-center ${className}`}>
      <div ref={containerRef} className="w-full flex justify-center" />
    </div>
  );
}
