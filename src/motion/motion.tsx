import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import gsap from 'gsap';

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

interface AnimatedNumberProps {
  value: number;
  format: (value: number) => string;
  className?: string;
  style?: CSSProperties;
}

/** Counts from the previous value to the next one whenever `value` changes. */
export function AnimatedNumber({
  value,
  format,
  className,
  style,
}: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const formatRef = useRef(format);
  const shownRef = useRef({ value });
  // The text node is written by the tween, so React must always see the same child.
  const [initialText] = useState(() => format(value));

  useLayoutEffect(() => {
    formatRef.current = format;
    if (spanRef.current) {
      spanRef.current.textContent = format(shownRef.current.value);
    }
  });

  useLayoutEffect(() => {
    const shown = shownRef.current;
    const write = () => {
      if (spanRef.current) {
        spanRef.current.textContent = formatRef.current(shown.value);
      }
    };
    if (shown.value === value || prefersReducedMotion()) {
      shown.value = value;
      write();
      return;
    }
    const tween = gsap.to(shown, {
      value,
      duration: 0.55,
      ease: 'power3.out',
      onUpdate: write,
    });
    return () => {
      tween.kill();
    };
  }, [value]);

  return (
    <span ref={spanRef} className={className} style={style}>
      {initialText}
    </span>
  );
}

/**
 * Tweens a list of numbers towards `target`. When `shapeKey` changes the list no
 * longer describes the same points, so it jumps instead of morphing.
 */
export function useTweenedNumbers(
  target: number[],
  shapeKey: string
): number[] {
  const [frame, setFrame] = useState({ shapeKey, values: target });
  const currentRef = useRef(target);
  const signature = target.join('|');
  const isSameShape =
    frame.shapeKey === shapeKey && frame.values.length === target.length;

  useEffect(() => {
    const from = currentRef.current;
    if (
      !isSameShape ||
      from.length !== target.length ||
      prefersReducedMotion()
    ) {
      currentRef.current = target;
      setFrame({ shapeKey, values: target });
      return;
    }
    if (from.every((v, i) => v === target[i])) return;
    const progress = { t: 0 };
    const tween = gsap.to(progress, {
      t: 1,
      duration: 0.55,
      ease: 'power3.out',
      onUpdate: () => {
        const values =
          progress.t >= 1
            ? target
            : from.map((v, i) => v + (target[i] - v) * progress.t);
        currentRef.current = values;
        setFrame({ shapeKey, values });
      },
    });
    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, shapeKey]);

  return isSameShape ? frame.values : target;
}

/**
 * Slides the winner badge from the previous winner's card to the new one.
 * Mark cards with `data-winner-card` and the badge with `data-winner-badge`.
 */
export function useWinnerBadgeMotion(
  containerRef: { current: HTMLElement | null },
  winnerKey: string
) {
  const previousKeyRef = useRef(winnerKey);

  useLayoutEffect(() => {
    const previousKey = previousKeyRef.current;
    previousKeyRef.current = winnerKey;
    const container = containerRef.current;
    if (!container || previousKey === winnerKey || prefersReducedMotion())
      return;

    const cards = Array.from(
      container.querySelectorAll<HTMLElement>('[data-winner-card]')
    ).filter((el) => el.offsetParent !== null);
    const from = cards.find((el) => el.dataset.winnerCard === previousKey);
    const to = cards.find((el) => el.dataset.winnerCard === winnerKey);
    const badge = to?.querySelector<HTMLElement>('[data-winner-badge]');
    if (!from || !to || !badge) return;

    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const tl = gsap.timeline();
    tl.set(to, { position: 'relative', zIndex: 2 })
      .fromTo(
        badge,
        { x: a.left - b.left, y: a.top - b.top, scale: 1.12 },
        {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: 'back.out(1.3)',
          clearProps: 'transform',
        }
      )
      .set(to, { clearProps: 'position,zIndex' });
    return () => {
      tl.progress(1).kill();
    };
  }, [winnerKey, containerRef]);
}

interface CollapseProps {
  id: string;
  open: boolean;
  children: ReactNode;
}

/** Height-animated disclosure body. Closed content is out of the tab order. */
export function Collapse({ id, open, children }: CollapseProps) {
  return (
    <div id={id} className={`fold${open ? ' is-open' : ''}`} inert={!open}>
      <div className="fold-inner">{children}</div>
    </div>
  );
}

interface FoldToggleProps {
  controls: string;
  open: boolean;
  label: string;
  summary?: string;
  onToggle: () => void;
}

export function FoldToggle({
  controls,
  open,
  label,
  summary,
  onToggle,
}: FoldToggleProps) {
  return (
    <button
      type="button"
      className={`fold-toggle${open ? ' is-open' : ''}`}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
    >
      <span className="fold-toggle-label">{label}</span>
      {summary && (
        <span className="fold-toggle-summary tabular-nums">{summary}</span>
      )}
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="fold-toggle-chevron"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>
  );
}
