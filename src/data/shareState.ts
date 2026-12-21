import {
  createSlotFromPreset,
  type BodyClassId,
  type CarSlotConfig,
  type GlobalAssumptions,
  type PowertrainId,
} from './cars.ts';

/**
 * The whole comparison lives in the query string, so a link is all it takes to
 * save or share it. Only values that differ from the page's own preset are
 * written, which keeps an untouched page at its clean, canonical URL.
 */
export interface ComparisonState {
  assumptions: GlobalAssumptions;
  slots: CarSlotConfig[];
  compareCount: 2 | 3;
  country: string;
  /** Fuel prices were typed in by hand; otherwise the link follows live prices. */
  fuelEdited: boolean;
}

type NumericAssumption = {
  [K in keyof GlobalAssumptions]: GlobalAssumptions[K] extends number
    ? K
    : never;
}[keyof GlobalAssumptions];
type NumericSlotField = {
  [K in keyof CarSlotConfig]: CarSlotConfig[K] extends number ? K : never;
}[keyof CarSlotConfig];

const ASSUMPTION_FIELDS: Array<[string, NumericAssumption, number, number]> = [
  ['km', 'annualKm', 5000, 40000],
  ['ha', 'homeAcPrice', 0.05, 1.5],
  ['pa', 'publicAcPrice', 0.05, 1.5],
  ['pd', 'publicDcPrice', 0.05, 2],
  ['sh', 'homeAcShare', 0, 100],
  ['sa', 'publicAcShare', 0, 100],
  ['sd', 'publicDcShare', 0, 100],
  ['fee', 'monthlyChargingFee', 0, 100],
  ['wb', 'wallboxCost', 0, 6000],
];

const FUEL_FIELDS: Array<[string, NumericAssumption, number, number]> = [
  ['gp', 'gasolinePrice', 0.5, 4],
  ['dp', 'dieselPrice', 0.5, 4],
];

const WALLBOX_FLAGS = [
  'rentWallboxElectric',
  'rentWallboxHybrid',
  'buyWallboxElectric',
  'buyWallboxHybrid',
] as const;

const SLOT_FIELDS: Array<[string, NumericSlotField, number, number]> = [
  ['pp', 'purchasePrice', 1000, 250000],
  ['rs', 'resalePct', 10, 90],
  ['sb', 'subsidyAmount', 0, 25000],
  ['co', 'consumption', 1, 40],
  ['hw', 'hybridWeightedFuel', 0, 25],
  ['hd', 'hybridDepletedFuel', 1, 25],
  ['hr', 'hybridElectricRangeKm', 5, 250],
  ['hb', 'hybridBatteryKwh', 1, 60],
  ['sv', 'annualService', 0, 5000],
  ['tx', 'annualTax', 0, 4000],
  ['in', 'annualInsurance', 0, 6000],
];

const POWERTRAINS: PowertrainId[] = [
  'gasoline',
  'diesel',
  'hybrid',
  'electric',
];
const BODIES: BodyClassId[] = ['compact', 'sedan', 'suv'];
const HORIZONS = [1, 3, 5, 8];

function parseNumber(
  raw: string | null,
  min: number,
  max: number
): number | null {
  if (raw === null || raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null;
}

function encodeSlot(slot: CarSlotConfig, years: number): string {
  const preset = createSlotFromPreset(
    slot.slotId,
    slot.powertrain,
    slot.bodyClass,
    years
  );
  const parts: string[] = [slot.powertrain, slot.bodyClass];
  for (const [key, field] of SLOT_FIELDS) {
    if (slot[field] !== preset[field]) parts.push(`${key}${slot[field]}`);
  }
  if (slot.subsidyEnabled) parts.push('su1');
  if (slot.hybridTripProfile === 'long') parts.push('tl1');
  return parts.join('*');
}

function decodeSlot(
  token: string,
  index: number,
  years: number
): CarSlotConfig | null {
  const [powertrain, bodyClass, ...fields] = token.split('*');
  if (
    !POWERTRAINS.includes(powertrain as PowertrainId) ||
    !BODIES.includes(bodyClass as BodyClassId)
  ) {
    return null;
  }
  const slot = createSlotFromPreset(
    `slot-${index + 1}`,
    powertrain as PowertrainId,
    bodyClass as BodyClassId,
    years
  );
  for (const entry of fields) {
    const key = entry.slice(0, 2);
    const raw = entry.slice(2);
    if (key === 'su') slot.subsidyEnabled = raw === '1';
    if (key === 'tl') slot.hybridTripProfile = raw === '1' ? 'long' : 'short';
    const spec = SLOT_FIELDS.find(([k]) => k === key);
    if (!spec) continue;
    const value = parseNumber(raw, spec[2], spec[3]);
    if (value !== null) slot[spec[1]] = value;
  }
  return slot;
}

/** Returns '' when the comparison still equals the page's own preset. */
export function encodeComparison(
  state: ComparisonState,
  base: ComparisonState
): string {
  const params = new URLSearchParams();
  const a = state.assumptions;
  const b = base.assumptions;

  if (a.comparisonMode !== b.comparisonMode) params.set('m', a.comparisonMode);
  if (a.years !== b.years) params.set('y', String(a.years));
  for (const [key, field] of ASSUMPTION_FIELDS) {
    if (a[field] !== b[field]) params.set(key, String(a[field]));
  }
  if (state.fuelEdited) {
    for (const [key, field] of FUEL_FIELDS) params.set(key, String(a[field]));
  }
  if (WALLBOX_FLAGS.some((flag) => a[flag] !== b[flag])) {
    params.set(
      'wf',
      WALLBOX_FLAGS.map((flag) => (a[flag] ? '1' : '0')).join('')
    );
  }

  const encodeCars = (s: ComparisonState) =>
    s.slots
      .slice(0, s.compareCount)
      .map((slot) => encodeSlot(slot, s.assumptions.years))
      .join('_');
  const cars = encodeCars(state);
  if (cars !== encodeCars(base)) params.set('cars', cars);

  if (state.country !== base.country) params.set('ct', state.country);
  return params.toString();
}

/** Reads a shared link. Unknown or broken values fall back to the preset. */
export function decodeComparison(
  search: string,
  base: ComparisonState
): ComparisonState {
  const params = new URLSearchParams(search);
  const assumptions: GlobalAssumptions = { ...base.assumptions };

  const mode = params.get('m');
  if (mode === 'tco' || mode === 'energy') assumptions.comparisonMode = mode;
  const years = Number(params.get('y'));
  if (HORIZONS.includes(years)) assumptions.years = years;
  for (const [key, field, min, max] of ASSUMPTION_FIELDS) {
    const value = parseNumber(params.get(key), min, max);
    if (value !== null) assumptions[field] = value;
  }
  let fuelEdited = false;
  for (const [key, field, min, max] of FUEL_FIELDS) {
    const value = parseNumber(params.get(key), min, max);
    if (value !== null) {
      assumptions[field] = value;
      fuelEdited = true;
    }
  }
  const flags = params.get('wf') ?? '';
  if (/^[01]{4}$/.test(flags)) {
    WALLBOX_FLAGS.forEach((flag, i) => {
      assumptions[flag] = flags[i] === '1';
    });
  }

  let { compareCount } = base;
  // Preset cars carry resale values for the preset's horizon, so rebuild them.
  let slots =
    assumptions.years === base.assumptions.years
      ? base.slots
      : base.slots.map((slot) =>
          createSlotFromPreset(
            slot.slotId,
            slot.powertrain,
            slot.bodyClass,
            assumptions.years
          )
        );
  const decoded = (params.get('cars') ?? '')
    .split('_')
    .slice(0, 3)
    .map((token, i) => decodeSlot(token, i, assumptions.years))
    .filter((slot): slot is CarSlotConfig => slot !== null);
  if (decoded.length >= 2) {
    compareCount = decoded.length === 3 ? 3 : 2;
    slots = slots.map((slot, i) => ({
      ...(decoded[i] ?? slot),
      slotId: slot.slotId,
    }));
  }

  const country = params.get('ct');
  return {
    assumptions,
    slots,
    compareCount,
    country: country && /^[A-Z]{2}$/.test(country) ? country : base.country,
    fuelEdited,
  };
}
