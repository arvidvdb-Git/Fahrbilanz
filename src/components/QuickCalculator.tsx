import { useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import {
  type BodyClassId,
  type GlobalAssumptions,
  POWERTRAIN_META,
  POWERTRAIN_ORDER,
  type PowertrainId,
  calculateTco,
  createSlotFromPreset,
  formatEur,
} from '../data/cars';
import { LIVE_COPY } from '../i18n/liveCopy';
import { type Language, TRANSLATIONS } from '../i18n/translations';
import { AnimatedNumber } from '../motion/motion';
import { CarSketch } from './CarSketch';

type HomeCharging = 'yes' | 'mixed' | 'no';

const CHARGING_MIX: Record<
  HomeCharging,
  Pick<GlobalAssumptions, 'homeAcShare' | 'publicAcShare' | 'publicDcShare'>
> = {
  yes: { homeAcShare: 80, publicAcShare: 15, publicDcShare: 5 },
  mixed: { homeAcShare: 50, publicAcShare: 30, publicDcShare: 20 },
  no: { homeAcShare: 0, publicAcShare: 50, publicDcShare: 50 },
};

const BODY_CLASSES: BodyClassId[] = ['compact', 'sedan', 'suv'];

/** What the studio needs to continue from the quick answer. */
export interface QuickComparison {
  assumptions: GlobalAssumptions;
  bodyClass: BodyClassId;
  /** Cheapest first. */
  powertrains: PowertrainId[];
}

interface QuickCalculatorProps {
  lang: Language;
  isDark: boolean;
  baseAssumptions: GlobalAssumptions;
  sketchRef: RefObject<HTMLDivElement | null>;
  onFineTune: (comparison: QuickComparison) => void;
}

export function QuickCalculator({
  lang,
  isDark,
  baseAssumptions,
  sketchRef,
  onFineTune,
}: QuickCalculatorProps) {
  const t = TRANSLATIONS[lang];
  const copy = LIVE_COPY[lang].quick;
  const [annualKm, setAnnualKm] = useState(baseAssumptions.annualKm);
  const [homeCharging, setHomeCharging] = useState<HomeCharging>('yes');
  const [bodyClass, setBodyClass] = useState<BodyClassId>('sedan');

  const hasWallbox = homeCharging !== 'no';
  const assumptions: GlobalAssumptions = {
    ...baseAssumptions,
    ...CHARGING_MIX[homeCharging],
    annualKm,
    rentWallboxElectric: hasWallbox && baseAssumptions.rentWallboxElectric,
    buyWallboxElectric: hasWallbox && baseAssumptions.buyWallboxElectric,
  };

  const monthlyCost = (pt: PowertrainId) =>
    calculateTco(
      createSlotFromPreset(`quick-${pt}`, pt, bodyClass, assumptions.years),
      assumptions
    ).monthlyTco;
  const costs = POWERTRAIN_ORDER.map((id) => ({
    id,
    monthly: monthlyCost(id),
  }));
  const ranking = [...costs].sort((a, b) => a.monthly - b.monthly);
  const winner = ranking[0];
  const priciest = ranking[ranking.length - 1];

  const colorOf = (id: PowertrainId) =>
    isDark ? POWERTRAIN_META[id].darkColor : POWERTRAIN_META[id].color;
  const formatMonthly = (value: number) => formatEur(value, 0, t.locale);

  return (
    <div className="quick-card">
      <h2 className="quick-title">{copy.title}</h2>

      <div className="quick-questions">
        <div className="quick-field quick-field-wide">
          <div className="assumption-label-row">
            <label htmlFor="quick-km" className="assumption-label">
              {copy.kmLabel}
            </label>
            <span className="assumption-val tabular-nums">
              {annualKm.toLocaleString(t.locale)} {t.studio.kmUnit}
            </span>
          </div>
          <input
            id="quick-km"
            type="range"
            min={5000}
            max={40000}
            step={1000}
            value={annualKm}
            onChange={(e) => setAnnualKm(Number(e.target.value))}
            className="range-input"
          />
        </div>

        <div className="quick-field">
          <span className="assumption-label">{copy.homeLabel}</span>
          <div
            className="horizon-tabs"
            role="group"
            aria-label={copy.homeLabel}
          >
            {(
              [
                ['yes', copy.homeYes],
                ['mixed', copy.homeMixed],
                ['no', copy.homeNo],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={homeCharging === id}
                className={`horizon-btn${homeCharging === id ? ' is-active' : ''}`}
                onClick={() => setHomeCharging(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="quick-field">
          <span className="assumption-label">{copy.sizeLabel}</span>
          <div
            className="horizon-tabs"
            role="group"
            aria-label={copy.sizeLabel}
          >
            {BODY_CLASSES.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={bodyClass === id}
                className={`horizon-btn${bodyClass === id ? ' is-active' : ''}`}
                onClick={() => setBodyClass(id)}
              >
                {t.bodyClasses[id]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="quick-answer">
        <div className="quick-answer-copy">
          <span className="quick-answer-kicker">{copy.cheapest}</span>
          <strong
            className="quick-answer-name"
            style={{ color: colorOf(winner.id) }}
            aria-live="polite"
          >
            {t.powertrains[winner.id].label}
          </strong>
          <span className="quick-answer-price">
            <AnimatedNumber
              value={winner.monthly}
              format={formatMonthly}
              className="tabular-nums"
            />{' '}
            <small>{copy.perMonth}</small>
          </span>
          <span className="quick-answer-saves">
            {copy.saves(
              formatMonthly(priciest.monthly - winner.monthly),
              t.powertrains[priciest.id].shortLabel
            )}
          </span>
        </div>
        <div className="quick-sketch" ref={sketchRef}>
          <CarSketch
            powertrain={winner.id}
            bodyClass={bodyClass}
            accentColor={colorOf(winner.id)}
            className="quick-sketch-svg"
            animated
          />
        </div>
      </div>

      <ul
        className="quick-ranking"
        style={{ '--rows': costs.length } as CSSProperties}
      >
        {costs.map(({ id, monthly }) => (
          <li
            key={id}
            className={`quick-rank${id === winner.id ? ' is-winner' : ''}`}
            style={
              {
                '--rank': ranking.findIndex((r) => r.id === id),
                '--fill': monthly / priciest.monthly,
                '--pt-color': colorOf(id),
              } as CSSProperties
            }
          >
            <span className="quick-rank-name">
              {t.powertrains[id].shortLabel}
            </span>
            <span className="quick-rank-track" aria-hidden="true">
              <span className="quick-rank-bar" />
            </span>
            <AnimatedNumber
              value={monthly}
              format={formatMonthly}
              className="quick-rank-value tabular-nums"
            />
          </li>
        ))}
      </ul>

      <div className="quick-foot">
        <span className="quick-basis">{copy.basis}</span>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            onFineTune({
              assumptions,
              bodyClass,
              powertrains: ranking.map((r) => r.id),
            })
          }
        >
          {copy.fineTune}
        </button>
      </div>
    </div>
  );
}
