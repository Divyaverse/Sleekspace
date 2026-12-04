'use client';

import { useEffect, useRef } from 'react';

// Cloudflare's official always-pass testing sitekey (displays a "For testing only" banner in production)
const CLOUDFLARE_TEST_SITEKEY = '1x00000000000000000000AA';

export function isLiveTurnstileConfigured(siteKeyProp = '') {
  const effectiveKey = (
    siteKeyProp ||
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY ||
    ''
  ).trim();
  return Boolean(effectiveKey && effectiveKey !== CLOUDFLARE_TEST_SITEKEY);
}

/**
 * Cloudflare Turnstile React Component
 * Loads Turnstile explicitly and renders a dark-themed challenge widget
 * when live Cloudflare Turnstile keys are configured.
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

  // Keep latest callbacks in refs so typing in the parent form never resets or destroys the widget
  const onVerifyRef = useRef(onVerify);
  const onErrorRef = useRef(onError);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
    onExpireRef.current = onExpire;
  }, [onVerify, onError, onExpire]);

  const effectiveSiteKey = (
    siteKey ||
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY ||
    ''
  ).trim();
  const isLiveKey = Boolean(
    effectiveSiteKey && effectiveSiteKey !== CLOUDFLARE_TEST_SITEKEY
  );

  useEffect(() => {
    if (!isLiveKey) {
      // Do not render Cloudflare's dummy test banner on live/unconfigured deployments
      onVerifyRef.current?.('turnstile-unconfigured');
      return;
    }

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
            if (isMounted) onVerifyRef.current?.(token);
          },
          'error-callback': () => {
            if (isMounted) onErrorRef.current?.();
          },
          'expired-callback': () => {
            if (isMounted) onExpireRef.current?.();
          },
        });
      } catch (err) {
        console.error('Turnstile render exception:', err);
      }
    };

    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.addEventListener('load', renderWidget);
      document.head.appendChild(script);
    } else if (window.turnstile) {
      renderWidget();
    } else {
      script.addEventListener('load', renderWidget);
    }

    return () => {
      isMounted = false;
      if (script) {
        script.removeEventListener('load', renderWidget);
      }
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch (_) {}
        widgetIdRef.current = null;
      }
    };
  }, [effectiveSiteKey, isLiveKey]);

  if (!isLiveKey) {
    return null;
  }

  return (
    <div className={`turnstile-wrapper my-2.5 min-h-[65px] w-full overflow-hidden flex items-center justify-center ${className}`}>
      <div ref={containerRef} className="w-full max-w-full flex justify-center" />
    </div>
  );
}
