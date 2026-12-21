import { useEffect, useState } from 'react';
import { LIVE_COPY } from '../i18n/liveCopy';
import type { Language } from '../i18n/translations';

interface ShareButtonProps {
  lang: Language;
  query: string;
}

export function ShareButton({ lang, query }: ShareButtonProps) {
  const copy = LIVE_COPY[lang].share;
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = `${window.location.origin}${window.location.pathname}${
    query ? `?${query}` : ''
  }#compare`;

  useEffect(() => {
    if (status !== 'copied') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  const handleShare = async () => {
    // Native share sheets are useful on touch devices; on desktop, copying is quicker.
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch && navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  };

  return (
    <div className="share-box">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={handleShare}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 15V4" />
          <polyline points="8 8 12 4 16 8" />
          <path d="M5 13v6h14v-6" />
        </svg>
        <span aria-live="polite">
          {status === 'copied' ? copy.copied : copy.button}
        </span>
      </button>
      {status === 'manual' && (
        <input
          readOnly
          value={url}
          aria-label={copy.linkLabel}
          className="num-input"
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
